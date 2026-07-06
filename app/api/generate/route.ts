import Anthropic from "@anthropic-ai/sdk"
import { prisma } from "@/lib/db"
import { requireUser, authError } from "@/lib/auth"
import { decryptApiKey } from "@/lib/crypto"
import type { User, UsageStatus } from "@prisma/client"

export const runtime = "nodejs"

// Allowlist: only these two models may be requested from the client.
const MODELS = {
  "opus-4.6": "claude-opus-4-6",
  "opus-4.7": "claude-opus-4-7",
} as const

type ModelKey = keyof typeof MODELS

export async function POST(request: Request) {
  // 1. Authenticate — the key now comes from the DB, tied to this user.
  let user: User
  try {
    user = await requireUser()
  } catch (err) {
    return authError(err)
  }

  const { prompt, model = "opus-4.7", effort = "high" } = await request.json().catch(() => ({}))

  if (typeof prompt !== "string" || prompt.trim() === "") {
    return Response.json({ error: "Missing 'prompt'." }, { status: 400 })
  }
  if (!(model in MODELS)) {
    return Response.json(
      { error: `Unknown model. Use one of: ${Object.keys(MODELS).join(", ")}.` },
      { status: 400 },
    )
  }
  const modelId = MODELS[model as ModelKey]

  // 2. Pull the caller's most recent active key and decrypt it in memory.
  const keyRow = await prisma.apiKey.findFirst({
    where: { userId: user.id, revoked: false },
    orderBy: { createdAt: "desc" },
  })
  if (!keyRow) {
    return Response.json(
      { error: "No API key on file. Add one under Developer → Keys first." },
      { status: 400 },
    )
  }
  const apiKey = decryptApiKey(keyRow)

  // Capture primitives so the logging closure doesn't depend on nullable objects.
  const userId = user.id
  const keyId = keyRow.id
  const effortValue = typeof effort === "string" ? effort : null
  const startedAt = Date.now()

  // Helper: persist one usage record + bump the key's lastUsedAt.
  async function logUsage(
    status: UsageStatus,
    extra: { inputTokens?: number; outputTokens?: number; errorMessage?: string } = {},
  ) {
    await prisma.usageLog.create({
      data: {
        userId,
        apiKeyId: keyId,
        model: modelId,
        effort: effortValue,
        status,
        inputTokens: extra.inputTokens ?? null,
        outputTokens: extra.outputTokens ?? null,
        latencyMs: Date.now() - startedAt,
        errorMessage: extra.errorMessage ?? null,
      },
    })
    await prisma.apiKey
      .update({ where: { id: keyId }, data: { lastUsedAt: new Date() } })
      .catch(() => {})
  }

  // 3. Kick off the stream (adaptive thinking + effort; no sampling params — see 4.7 rules).
  const client = new Anthropic({ apiKey })
  const stream = client.messages.stream({
    model: modelId,
    max_tokens: 64000,
    thinking: { type: "adaptive" },
    output_config: { effort },
    messages: [{ role: "user", content: prompt }],
  })

  // 4. Surface an auth/setup failure before streaming begins, and log it.
  try {
    await stream.withResponse()
  } catch (err) {
    if (err instanceof Anthropic.AuthenticationError) {
      await logUsage("ERROR", { errorMessage: "Invalid API key." })
      return Response.json({ error: "Stored API key is invalid or revoked." }, { status: 401 })
    }
    if (err instanceof Anthropic.APIError) {
      await logUsage("ERROR", { errorMessage: err.message })
      return Response.json({ error: err.message }, { status: err.status ?? 502 })
    }
    await logUsage("ERROR", { errorMessage: "Upstream error." })
    return Response.json({ error: "Upstream error." }, { status: 502 })
  }

  // 5. Stream text deltas to the client; log the outcome when the turn ends.
  const encoder = new TextEncoder()
  const body = new ReadableStream({
    async start(controller) {
      try {
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            controller.enqueue(encoder.encode(event.delta.text))
          }
        }
        const final = await stream.finalMessage()
        await logUsage(final.stop_reason === "refusal" ? "REFUSAL" : "SUCCESS", {
          inputTokens: final.usage.input_tokens,
          outputTokens: final.usage.output_tokens,
        })
        controller.close()
      } catch (err) {
        await logUsage("ERROR", {
          errorMessage: err instanceof Error ? err.message : "Stream error.",
        })
        controller.error(err)
      }
    },
  })

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  })
}
