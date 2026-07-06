import { prisma } from "@/lib/db"
import { requireUser, authError } from "@/lib/auth"

export const runtime = "nodejs"

// The caller's own usage logs (their generations only).
//   GET /api/dev/logs?limit=100
export async function GET(request: Request) {
  let user
  try {
    user = await requireUser()
  } catch (err) {
    return authError(err)
  }

  const { searchParams } = new URL(request.url)
  const limit = Math.min(Number(searchParams.get("limit")) || 100, 500)

  const logs = await prisma.usageLog.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: limit,
    select: {
      id: true,
      model: true,
      effort: true,
      status: true,
      inputTokens: true,
      outputTokens: true,
      latencyMs: true,
      errorMessage: true,
      createdAt: true,
    },
  })
  return Response.json({ logs })
}
