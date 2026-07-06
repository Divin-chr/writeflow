import { getSessionUser } from "@/lib/auth"

export const runtime = "nodejs"

// Who am I? Used by the client to gate UI and route by role.
export async function GET() {
  const user = await getSessionUser()
  if (!user) return Response.json({ error: "Not authenticated." }, { status: 401 })
  return Response.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      mfaEnabled: user.mfaEnabled,
    },
  })
}
