import { prisma } from "./db"

// Sliding-window brute-force protection for login, backed by the login_attempts
// table. Failures age out of the window automatically (no persistent lock row).
const WINDOW_MS = 15 * 60 * 1000
const MAX_FAILS_PER_EMAIL = 5 // account lockout threshold
const MAX_FAILS_PER_IP = 20 // spray protection

export async function checkLoginRateLimit(
  email: string,
  ip: string | null,
): Promise<{ limited: boolean; reason?: "account" | "ip" }> {
  const since = new Date(Date.now() - WINDOW_MS)
  const [emailFails, ipFails] = await Promise.all([
    prisma.loginAttempt.count({ where: { email, success: false, createdAt: { gt: since } } }),
    ip
      ? prisma.loginAttempt.count({ where: { ipAddress: ip, success: false, createdAt: { gt: since } } })
      : Promise.resolve(0),
  ])
  if (emailFails >= MAX_FAILS_PER_EMAIL) return { limited: true, reason: "account" }
  if (ipFails >= MAX_FAILS_PER_IP) return { limited: true, reason: "ip" }
  return { limited: false }
}

export async function recordLoginAttempt(email: string, ip: string | null, success: boolean) {
  await prisma.loginAttempt.create({ data: { email, ipAddress: ip, success } })
}
