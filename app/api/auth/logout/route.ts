import { getSessionUser, destroySession } from "@/lib/auth"
import { audit, clientMeta } from "@/lib/audit"

export const runtime = "nodejs"

export async function POST(request: Request) {
  const user = await getSessionUser()
  await destroySession()
  if (user) {
    const meta = clientMeta(request)
    await audit("LOGOUT", { actorId: user.id, ip: meta.ip, userAgent: meta.userAgent })
  }
  return Response.json({ ok: true })
}
