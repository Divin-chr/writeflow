import { prisma } from "@/lib/db"
import { requireSession, authError, revokeOtherSessions } from "@/lib/auth"
import { audit, clientMeta } from "@/lib/audit"
import { verifyUserOtp } from "@/lib/otp"

export const runtime = "nodejs"

// Confirm the emailed code and turn MFA on. Revokes other sessions as a precaution.
export async function POST(request: Request) {
  let sess
  try {
    sess = await requireSession()
  } catch (err) {
    return authError(err)
  }
  const { user, sessionId } = sess
  const { code } = await request.json().catch(() => ({}))
  const meta = clientMeta(request)

  if (user.mfaEnabled) return Response.json({ error: "MFA is already enabled." }, { status: 400 })
  if (typeof code !== "string" || !/^\d{6}$/.test(code)) {
    return Response.json({ error: "Enter the 6-digit code." }, { status: 400 })
  }

  const result = await verifyUserOtp(user.id, "ENABLE_MFA", code)
  if (!result.ok) {
    const msg =
      result.reason === "expired"
        ? "Code expired. Start again."
        : result.reason === "too_many"
          ? "Too many attempts. Start again."
          : "Incorrect code."
    return Response.json({ error: msg }, { status: result.reason === "too_many" ? 429 : 401 })
  }

  await prisma.user.update({ where: { id: user.id }, data: { mfaEnabled: true } })
  const revoked = await revokeOtherSessions(user.id, sessionId)
  await audit("MFA_ENABLED", {
    actorId: user.id,
    metadata: { otherSessionsRevoked: revoked },
    ip: meta.ip,
    userAgent: meta.userAgent,
  })
  return Response.json({ enabled: true })
}
