import { requireUser, authError } from "@/lib/auth"
import { issueOtp } from "@/lib/otp"

export const runtime = "nodejs"

// Start enabling MFA: email a confirmation code to prove the address works.
export async function POST() {
  let user
  try {
    user = await requireUser()
  } catch (err) {
    return authError(err)
  }
  if (user.mfaEnabled) {
    return Response.json({ error: "MFA is already enabled." }, { status: 400 })
  }
  try {
    await issueOtp(user.id, user.email, "ENABLE_MFA")
  } catch (err) {
    console.error("MFA enable email failed", err)
    return Response.json(
      { error: "Couldn't send the verification email. Try again shortly." },
      { status: 502 },
    )
  }
  return Response.json({ sent: true })
}
