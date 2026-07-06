import { prisma } from "@/lib/db"
import { verifyPassword } from "@/lib/crypto"
import { setPendingMfa } from "@/lib/auth"
import { audit, clientMeta } from "@/lib/audit"
import { checkLoginRateLimit, recordLoginAttempt } from "@/lib/rateLimit"
import { issueOtp } from "@/lib/otp"

export const runtime = "nodejs"

export async function POST(request: Request) {
  const { email, password } = await request.json().catch(() => ({}))
  const meta = clientMeta(request)

  if (typeof email !== "string" || typeof password !== "string") {
    return Response.json({ error: "Email and password are required." }, { status: 400 })
  }

  // 1. Brute-force protection (sliding window on failures per email + per IP).
  const rl = await checkLoginRateLimit(email, meta.ip)
  if (rl.limited) {
    await audit("LOGIN_RATE_LIMITED", { metadata: { email, reason: rl.reason }, ip: meta.ip })
    return Response.json(
      { error: "Too many attempts. Try again in a few minutes." },
      { status: 429 },
    )
  }

  // 2. Verify credentials.
  const user = await prisma.user.findUnique({ where: { email } })
  const ok = user && (await verifyPassword(password, user.passwordHash))
  if (!user || !ok || user.status === "SUSPENDED") {
    await recordLoginAttempt(email, meta.ip, false)
    await audit("LOGIN_FAILED", { actorId: user?.id ?? null, metadata: { email }, ip: meta.ip })
    return Response.json({ error: "Invalid credentials." }, { status: 401 })
  }
  await recordLoginAttempt(email, meta.ip, true)

  // 3. MFA is mandatory for every account: never issue a session from the password
  //    step. Email a one-time code and hold a signed pending marker; the session is
  //    created only after the code is verified in /api/auth/login/verify.
  try {
    await issueOtp(user.id, user.email, "LOGIN")
  } catch (err) {
    console.error("MFA login email failed", err)
    return Response.json(
      { error: "Couldn't send your sign-in code. Try again shortly." },
      { status: 502 },
    )
  }
  await setPendingMfa(user.id)
  return Response.json({ mfaRequired: true })
}
