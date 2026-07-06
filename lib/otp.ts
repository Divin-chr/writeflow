import { prisma } from "./db"
import { generateOtpCode, hashOtp, verifyOtp } from "./crypto"
import { sendMail } from "./mailer"
import type { OtpPurpose } from "@prisma/client"

const OTP_TTL_MS = 1000 * 60 * 10 // 10 minutes
const MAX_OTP_ATTEMPTS = 5

const SUBJECTS: Record<OtpPurpose, string> = {
  LOGIN: "Your Writeflow sign-in code",
  ENABLE_MFA: "Confirm two-factor authentication",
}

// Generate a fresh code, invalidate any prior outstanding codes of the same
// purpose, store the hash, and email the plaintext.
export async function issueOtp(userId: string, email: string, purpose: OtpPurpose): Promise<void> {
  await prisma.emailOtp.updateMany({
    where: { userId, purpose, consumedAt: null },
    data: { consumedAt: new Date() },
  })
  const code = generateOtpCode()
  await prisma.emailOtp.create({
    data: {
      userId,
      purpose,
      codeHash: hashOtp(code),
      expiresAt: new Date(Date.now() + OTP_TTL_MS),
    },
  })
  await sendMail({
    to: email,
    subject: SUBJECTS[purpose],
    text: `Your Writeflow code is ${code}\n\nIt expires in 10 minutes. If you didn't request this, you can ignore this email.`,
  })
}

// Verify a submitted code. Consumes the code on success or when attempts are
// exhausted; increments the attempt counter on a wrong code.
export async function verifyUserOtp(
  userId: string,
  purpose: OtpPurpose,
  code: string,
): Promise<{ ok: boolean; reason?: "expired" | "too_many" | "invalid" }> {
  const otp = await prisma.emailOtp.findFirst({
    where: { userId, purpose, consumedAt: null },
    orderBy: { createdAt: "desc" },
  })
  if (!otp || otp.expiresAt < new Date()) return { ok: false, reason: "expired" }
  if (otp.attempts >= MAX_OTP_ATTEMPTS) {
    await prisma.emailOtp.update({ where: { id: otp.id }, data: { consumedAt: new Date() } })
    return { ok: false, reason: "too_many" }
  }
  if (!verifyOtp(code, otp.codeHash)) {
    await prisma.emailOtp.update({ where: { id: otp.id }, data: { attempts: { increment: 1 } } })
    return { ok: false, reason: "invalid" }
  }
  await prisma.emailOtp.update({ where: { id: otp.id }, data: { consumedAt: new Date() } })
  return { ok: true }
}
