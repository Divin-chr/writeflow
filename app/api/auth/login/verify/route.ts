import { prisma } from "@/lib/db"
import { createSession, readPendingMfa, clearPendingMfa } from "@/lib/auth"
import { audit, clientMeta } from "@/lib/audit"
import { verifyUserOtp } from "@/lib/otp"

export const runtime = "nodejs"

// Step 2 of an MFA login: verify the emailed code, then establish the session.
export async function POST(request: Request) {
  const { code } = await request.json().catch(() => ({}))
  const meta = clientMeta(request)

  const userId = await readPendingMfa()
  if (!userId) {
    return Response.json({ error: "No pending login. Start again." }, { status: 401 })
  }
  if (typeof code !== "string" || !/^\d{6}$/.test(code)) {
    return Response.json({ error: "Enter the 6-digit code." }, { status: 400 })
  }

  const result = await verifyUserOtp(userId, "LOGIN", code)
  if (!result.ok) {
    if (result.reason === "too_many") {
      await clearPendingMfa()
      await audit("LOGIN_FAILED", { actorId: userId, metadata: { mfa: "too_many" }, ip: meta.ip })
      return Response.json({ error: "Too many attempts. Start again." }, { status: 429 })
    }
    const msg = result.reason === "expired" ? "Code expired. Start again." : "Incorrect code."
    return Response.json({ error: msg }, { status: 401 })
  }

  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user || user.status === "SUSPENDED") {
    await clearPendingMfa()
    return Response.json({ error: "Account unavailable." }, { status: 403 })
  }

  await createSession(user.id, meta)
  await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } })
  await clearPendingMfa()
  await audit("LOGIN_SUCCEEDED", { actorId: user.id, metadata: { mfa: true }, ip: meta.ip })
  return Response.json({ id: user.id, email: user.email, name: user.name, role: user.role })
}
