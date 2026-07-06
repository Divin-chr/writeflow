import { cookies } from "next/headers"
import { prisma } from "./db"
import { generateSessionToken, hashSessionToken, signToken, verifyToken } from "./crypto"
import type { Role, User } from "@prisma/client"

const SESSION_COOKIE = "wf_session"
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7 // 7 days
const MAX_ACTIVE_SESSIONS = 5 // concurrent-session cap per user
const PENDING_MFA_COOKIE = "wf_mfa_pending"
const PENDING_MFA_TTL_MS = 1000 * 60 * 10 // 10 min to complete the email challenge

// Thrown by the guards; routes convert it to an HTTP response via authError().
export class AuthError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message)
  }
}

export function authError(err: unknown): Response {
  if (err instanceof AuthError) {
    return Response.json({ error: err.message }, { status: err.status })
  }
  throw err // not an auth error — let it surface as a 500
}

// Create a session and set the session cookie. Stores only the token HASH.
export async function createSession(
  userId: string,
  meta: { ip?: string | null; userAgent?: string | null },
): Promise<void> {
  const { token, tokenHash } = generateSessionToken()
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS)

  await prisma.session.create({
    data: { userId, tokenHash, expiresAt, ipAddress: meta.ip, userAgent: meta.userAgent },
  })

  // Concurrent-session cap: revoke the oldest sessions beyond the limit.
  const active = await prisma.session.findMany({
    where: { userId, revokedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
    select: { id: true },
  })
  if (active.length > MAX_ACTIVE_SESSIONS) {
    await prisma.session.updateMany({
      where: { id: { in: active.slice(MAX_ACTIVE_SESSIONS).map((s) => s.id) } },
      data: { revokedAt: new Date() },
    })
  }

  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  })
}

// Revoke the current session and clear the cookie.
export async function destroySession(): Promise<void> {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE)?.value
  if (token) {
    await prisma.session.updateMany({
      where: { tokenHash: hashSessionToken(token), revokedAt: null },
      data: { revokedAt: new Date() },
    })
  }
  cookieStore.delete(SESSION_COOKIE)
}

// Resolve the current session (user + session id) from the cookie, or null.
export async function getSession(): Promise<{ user: User; sessionId: string } | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE)?.value
  if (!token) return null

  const session = await prisma.session.findUnique({
    where: { tokenHash: hashSessionToken(token) },
    include: { user: true },
  })
  if (!session || session.revokedAt || session.expiresAt < new Date()) return null
  if (session.user.status === "SUSPENDED") return null
  return { user: session.user, sessionId: session.id }
}

export async function getSessionUser(): Promise<User | null> {
  return (await getSession())?.user ?? null
}

// Guard: any authenticated (non-suspended) user.
export async function requireUser(): Promise<User> {
  const user = await getSessionUser()
  if (!user) throw new AuthError(401, "Not authenticated.")
  return user
}

// Guard that also yields the session id (for revoke-others / MFA changes).
export async function requireSession(): Promise<{ user: User; sessionId: string }> {
  const s = await getSession()
  if (!s) throw new AuthError(401, "Not authenticated.")
  return s
}

// Revoke every active session for a user.
export async function revokeAllSessions(userId: string): Promise<number> {
  const r = await prisma.session.updateMany({
    where: { userId, revokedAt: null },
    data: { revokedAt: new Date() },
  })
  return r.count
}

// Revoke all of a user's sessions except one (e.g. keep the current session).
export async function revokeOtherSessions(userId: string, keepSessionId: string): Promise<number> {
  const r = await prisma.session.updateMany({
    where: { userId, revokedAt: null, id: { not: keepSessionId } },
    data: { revokedAt: new Date() },
  })
  return r.count
}

// MFA-pending cookie — set after a valid password when MFA is on; read by /login/verify.
export async function setPendingMfa(userId: string): Promise<void> {
  const c = await cookies()
  c.set(PENDING_MFA_COOKIE, signToken({ userId }, PENDING_MFA_TTL_MS), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: Math.floor(PENDING_MFA_TTL_MS / 1000),
  })
}

export async function readPendingMfa(): Promise<string | null> {
  const c = await cookies()
  const t = c.get(PENDING_MFA_COOKIE)?.value
  if (!t) return null
  return verifyToken<{ userId: string }>(t)?.userId ?? null
}

export async function clearPendingMfa(): Promise<void> {
  ;(await cookies()).delete(PENDING_MFA_COOKIE)
}

// Guard: a specific role.
export async function requireRole(role: Role): Promise<User> {
  const user = await requireUser()
  if (user.role !== role) throw new AuthError(403, "Forbidden.")
  return user
}
