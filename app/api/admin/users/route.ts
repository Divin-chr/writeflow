import { prisma } from "@/lib/db"
import { requireRole, authError } from "@/lib/auth"

export const runtime = "nodejs"

// Admin-only: list all users. Never returns passwordHash.
export async function GET() {
  try {
    await requireRole("ADMIN")
  } catch (err) {
    return authError(err)
  }

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      status: true,
      createdAt: true,
      lastLoginAt: true,
      _count: { select: { apiKeys: true, usageLogs: true } },
    },
  })

  return Response.json({ users })
}
