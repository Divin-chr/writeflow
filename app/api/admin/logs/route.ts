import { prisma } from "@/lib/db"
import { requireRole, authError } from "@/lib/auth"

export const runtime = "nodejs"

// Admin-only: read the audit trail or global usage logs across all users.
//   GET /api/admin/logs?type=audit|usage&limit=100
export async function GET(request: Request) {
  try {
    await requireRole("ADMIN")
  } catch (err) {
    return authError(err)
  }

  const { searchParams } = new URL(request.url)
  const type = searchParams.get("type") ?? "audit"
  const limit = Math.min(Number(searchParams.get("limit")) || 100, 500)

  if (type === "usage") {
    const logs = await prisma.usageLog.findMany({
      orderBy: { createdAt: "desc" },
      take: limit,
      include: { user: { select: { email: true } } },
    })
    return Response.json({ type, logs })
  }

  if (type === "audit") {
    const logs = await prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: limit,
      include: { actor: { select: { email: true } } },
    })
    return Response.json({ type, logs })
  }

  return Response.json({ error: "type must be 'audit' or 'usage'." }, { status: 400 })
}
