import { prisma } from "@/lib/db"
import { requireUser, authError } from "@/lib/auth"
import { audit, clientMeta } from "@/lib/audit"

export const runtime = "nodejs"

// Revoke one of the caller's own keys. Scoped to the owner — a user can't
// revoke someone else's key (the where-clause includes userId).
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  let user
  try {
    user = await requireUser()
  } catch (err) {
    return authError(err)
  }

  const { id } = await params
  const meta = clientMeta(request)

  const result = await prisma.apiKey.updateMany({
    where: { id, userId: user.id, revoked: false },
    data: { revoked: true, revokedAt: new Date() },
  })

  if (result.count === 0) {
    return Response.json({ error: "Key not found." }, { status: 404 })
  }

  await audit("API_KEY_REVOKED", {
    actorId: user.id,
    targetType: "ApiKey",
    targetId: id,
    ip: meta.ip,
    userAgent: meta.userAgent,
  })

  return Response.json({ ok: true })
}
