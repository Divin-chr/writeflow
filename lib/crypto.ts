import crypto from "crypto"
import bcrypt from "bcryptjs"

// ─── API key encryption (reversible — keys must stay usable) ─────────────────
//
// AES-256-GCM. The 32-byte key comes from ENCRYPTION_KEY (64 hex chars).
// Generate one with:  openssl rand -hex 32
// Rotating this key makes every stored API key undecryptable, so treat it as a
// long-lived secret (secrets manager in prod, never committed).

const ALGO = "aes-256-gcm"

function getKey(): Buffer {
  const hex = process.env.ENCRYPTION_KEY
  if (!hex) throw new Error("ENCRYPTION_KEY is not set")
  const key = Buffer.from(hex, "hex")
  if (key.length !== 32) {
    throw new Error("ENCRYPTION_KEY must be 32 bytes (64 hex chars)")
  }
  return key
}

export interface EncryptedKey {
  ciphertext: string // hex
  iv: string // hex
  authTag: string // hex
  last4: string
}

export function encryptApiKey(plaintext: string): EncryptedKey {
  const iv = crypto.randomBytes(12) // 96-bit nonce, recommended for GCM
  const cipher = crypto.createCipheriv(ALGO, getKey(), iv)
  const ciphertext = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ])
  return {
    ciphertext: ciphertext.toString("hex"),
    iv: iv.toString("hex"),
    authTag: cipher.getAuthTag().toString("hex"),
    last4: plaintext.slice(-4),
  }
}

export function decryptApiKey(enc: {
  ciphertext: string
  iv: string
  authTag: string
}): string {
  const decipher = crypto.createDecipheriv(
    ALGO,
    getKey(),
    Buffer.from(enc.iv, "hex"),
  )
  decipher.setAuthTag(Buffer.from(enc.authTag, "hex"))
  const plaintext = Buffer.concat([
    decipher.update(Buffer.from(enc.ciphertext, "hex")),
    decipher.final(), // throws if the authTag doesn't verify (tampering)
  ])
  return plaintext.toString("utf8")
}

// ─── Passwords (one-way hash) ────────────────────────────────────────────────

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12)
}

export async function verifyPassword(
  password: string,
  hash: string,
): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

// ─── Session tokens (store the hash, hand out the raw token once) ────────────

export function generateSessionToken(): { token: string; tokenHash: string } {
  const token = crypto.randomBytes(32).toString("hex")
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex")
  return { token, tokenHash }
}

export function hashSessionToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex")
}

// ─── One-time email codes (MFA) ──────────────────────────────────────────────

export function generateOtpCode(): string {
  // 6-digit, uniformly random.
  return crypto.randomInt(0, 1_000_000).toString().padStart(6, "0")
}

// Keyed hash so a DB leak can't be brute-forced offline without ENCRYPTION_KEY.
export function hashOtp(code: string): string {
  return crypto.createHmac("sha256", getKey()).update(code).digest("hex")
}

export function verifyOtp(code: string, codeHash: string): boolean {
  const a = Buffer.from(hashOtp(code))
  const b = Buffer.from(codeHash)
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}

// ─── Signed short-lived tokens (the MFA-pending cookie) ──────────────────────

export function signToken(payload: Record<string, unknown>, ttlMs: number): string {
  const data = Buffer.from(JSON.stringify({ ...payload, exp: Date.now() + ttlMs })).toString(
    "base64url",
  )
  const sig = crypto.createHmac("sha256", getKey()).update(data).digest("base64url")
  return `${data}.${sig}`
}

export function verifyToken<T = Record<string, unknown>>(token: string): T | null {
  const [data, sig] = token.split(".")
  if (!data || !sig) return null
  const expected = crypto.createHmac("sha256", getKey()).update(data).digest("base64url")
  const sb = Buffer.from(sig)
  const eb = Buffer.from(expected)
  if (sb.length !== eb.length || !crypto.timingSafeEqual(sb, eb)) return null
  try {
    const body = JSON.parse(Buffer.from(data, "base64url").toString())
    if (typeof body.exp !== "number" || body.exp < Date.now()) return null
    return body as T
  } catch {
    return null
  }
}
