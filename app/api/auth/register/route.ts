import { prisma } from "@/lib/db"
import { hashPassword } from "@/lib/crypto"
import { setPendingMfa } from "@/lib/auth"
import { audit, clientMeta } from "@/lib/audit"
import { issueOtp } from "@/lib/otp"

export const runtime = "nodejs"

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Self-serve sign-up. Always creates a USER (never DEVELOPER/ADMIN). MFA is
// mandatory, so registration does NOT log in directly — it emails a one-time
// code and returns `mfaRequired`; the client confirms it via /api/auth/login/verify.
export async function POST(request: Request) {
  const { email, password, name } = await request.json().catch(() => ({}))
  const meta = clientMeta(request)

  if (typeof email !== "string" || !EMAIL_RE.test(email)) {
    return Response.json({ error: "Enter a valid email address." }, { status: 400 })
  }
  if (typeof password !== "string" || password.length < 10) {
    return Response.json({ error: "Password must be at least 10 characters." }, { status: 400 })
  }

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    return Response.json({ error: "That email can't be used." }, { status: 409 })
  }

  const user = await prisma.user.create({
    data: {
      email,
      name: typeof name === "string" && name.trim() ? name.trim() : null,
      role: "USER",
      mfaEnabled: true, // MFA is mandatory for all accounts
      passwordHash: await hashPassword(password),
    },
  })

  await audit("USER_REGISTERED", {
    actorId: user.id,
    targetType: "User",
    targetId: user.id,
    ip: meta.ip,
    userAgent: meta.userAgent,
  })

  // Email the verification code and hold a pending marker — no session yet.
  try {
    await issueOtp(user.id, user.email, "LOGIN")
  } catch (err) {
    console.error("Sign-up verification email failed", err)
    return Response.json(
      { error: "Account created, but we couldn't send your code. Try signing in." },
      { status: 502 },
    )
  }
  await setPendingMfa(user.id)
  return Response.json({ mfaRequired: true, email: user.email }, { status: 201 })
}
