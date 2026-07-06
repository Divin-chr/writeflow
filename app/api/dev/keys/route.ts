import { prisma } from "@/lib/db"
import { requireUser, authError } from "@/lib/auth"
import { encryptApiKey } from "@/lib/crypto"
import { audit, clientMeta } from "@/lib/audit"

export const runtime = "nodejs"

// List the caller's own keys — metadata only, never the decrypted key.
export async function GET() {
  let user
  try {
    user = await requireUser()
  } catch (err) {
    return authError(err)
  }

  const keys = await prisma.apiKey.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      label: true,
      provider: true,
      last4: true,
      revoked: true,
      lastUsedAt: true,
      createdAt: true,
    },
  })
  return Response.json({ keys })
}

// Add (encrypt + store) a new Anthropic key for the caller.
export async function POST(request: Request) {
  let user
  try {
    user = await requireUser()
  } catch (err) {
    return authError(err)
  }

  const { key, label } = await request.json().catch(() => ({}))
  const meta = clientMeta(request)

  if (typeof key !== "string" || !key.startsWith("sk-ant-")) {
    return Response.json({ error: "Provide a valid Anthropic key (starts with sk-ant-)." }, { status: 400 })
  }

  const enc = encryptApiKey(key.trim())
  const created = await prisma.apiKey.create({
    data: {
      userId: user.id,
      label: typeof label === "string" && label.trim() ? label.trim() : "Default",
      ciphertext: enc.ciphertext,
      iv: enc.iv,
      authTag: enc.authTag,
      last4: enc.last4,
    },
    select: { id: true, label: true, provider: true, last4: true, createdAt: true },
  })

  await audit("API_KEY_ADDED", {
    actorId: user.id,
    targetType: "ApiKey",
    targetId: created.id,
    metadata: { last4: created.last4 },
    ip: meta.ip,
    userAgent: meta.userAgent,
  })

  return Response.json({ key: created }, { status: 201 })
}
