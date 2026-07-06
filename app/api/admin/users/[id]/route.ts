import { prisma } from "@/lib/db"
import { requireRole, authError } from "@/lib/auth"
import { audit, clientMeta } from "@/lib/audit"
import { Role, UserStatus } from "@prisma/client"

export const runtime = "nodejs"

// Admin-only: change a user's role or status.
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  let admin
  try {
    admin = await requireRole("ADMIN")
  } catch (err) {
    return authError(err)
  }

  const { id } = await params
  const body = await request.json().catch(() => ({}))
  const meta = clientMeta(request)

  const data: { role?: Role; status?: UserStatus } = {}
  if (body.role !== undefined) {
    if (!(body.role in Role)) return Response.json({ error: "Invalid role." }, { status: 400 })
    data.role = body.role
  }
  if (body.status !== undefined) {
    if (!(body.status in UserStatus))
      return Response.json({ error: "Invalid status." }, { status: 400 })
    data.status = body.status
  }
  if (Object.keys(data).length === 0) {
    return Response.json({ error: "Nothing to update." }, { status: 400 })
  }

  const target = await prisma.user.findUnique({ where: { id } })
  if (!target) return Response.json({ error: "User not found." }, { status: 404 })

  const updated = await prisma.user.update({
    where: { id },
    data,
    select: { id: true, email: true, role: true, status: true },
  })

  // Record the most specific action available.
  const action =
    data.role !== undefined && data.role !== target.role
      ? "ROLE_CHANGED"
      : data.status === "SUSPENDED"
        ? "USER_SUSPENDED"
        : "USER_UPDATED"
  await audit(action, {
    actorId: admin.id,
    targetType: "User",
    targetId: id,
    metadata: { from: { role: target.role, status: target.status }, to: data },
    ip: meta.ip,
    userAgent: meta.userAgent,
  })

  return Response.json({ user: updated })
}
