import { requireUser, authError } from "@/lib/auth"

export const runtime = "nodejs"

// MFA is mandatory for all accounts — it cannot be disabled.
export async function POST() {
  try {
    await requireUser()
  } catch (err) {
    return authError(err)
  }
  return Response.json(
    { error: "Two-factor authentication is required and can't be turned off." },
    { status: 403 },
  )
}
