import { requireSession, authError, revokeOtherSessions } from "@/lib/auth"
import { audit, clientMeta } from "@/lib/audit"

export const runtime = "nodejs"

// "Log out everywhere else" — revoke all of the user's sessions except this one.
export async function POST(request: Request) {
  let sess
  try {
    sess = await requireSession()
  } catch (err) {
    return authError(err)
  }
  const { user, sessionId } = sess
  const meta = clientMeta(request)

  const revoked = await revokeOtherSessions(user.id, sessionId)
  await audit("SESSIONS_REVOKED", {
    actorId: user.id,
    metadata: { count: revoked },
    ip: meta.ip,
    userAgent: meta.userAgent,
  })
  return Response.json({ revoked })
}
