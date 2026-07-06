"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import KeyManager, { type ApiKeyRow } from "./KeyManager"

const MODELS = [
  { value: "opus-4.7", label: "Opus 4.7" },
  { value: "opus-4.6", label: "Opus 4.6" },
]

// "xhigh" is Opus 4.7 only — filtered out for 4.6 below.
const EFFORTS = ["low", "medium", "high", "xhigh", "max"]

type Me = { id: string; email: string; role: string }

export default function Playground() {
  // undefined = still loading, null = not authenticated
  const [me, setMe] = useState<Me | null | undefined>(undefined)
  const [activeKey, setActiveKey] = useState<ApiKeyRow | null>(null)

  const [prompt, setPrompt] = useState("")
  const [model, setModel] = useState("opus-4.7")
  const [effort, setEffort] = useState("high")
  const [output, setOutput] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const abortRef = useRef<AbortController | null>(null)

  async function loadKeys() {
    const res = await fetch("/api/dev/keys")
    if (!res.ok) return
    const keys: ApiKeyRow[] = (await res.json()).keys
    setActiveKey(keys.find((k) => !k.revoked) ?? null)
  }

  useEffect(() => {
    ;(async () => {
      const res = await fetch("/api/auth/me")
      if (res.status === 401) {
        setMe(null)
        return
      }
      setMe((await res.json()).user)
      await loadKeys()
    })()
  }, [])

  const efforts = model === "opus-4.7" ? EFFORTS : EFFORTS.filter((e) => e !== "xhigh")
  function onModelChange(next: string) {
    setModel(next)
    if (next !== "opus-4.7" && effort === "xhigh") setEffort("high")
  }

  async function generate() {
    setError("")
    setOutput("")
    if (!prompt.trim()) return setError("Enter a prompt.")

    setLoading(true)
    const controller = new AbortController()
    abortRef.current = controller
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, model, effort }),
        signal: controller.signal,
      })
      if (!res.ok) {
        setError((await res.json().catch(() => ({}))).error ?? "Request failed.")
        return
      }
      const reader = res.body!.getReader()
      const decoder = new TextDecoder()
      while (true) {
        const { value, done } = await reader.read()
        if (done) break
        setOutput((prev) => prev + decoder.decode(value, { stream: true }))
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError") setError("Connection error.")
    } finally {
      setLoading(false)
      abortRef.current = null
    }
  }

  // ─── Gated states ──────────────────────────────────────────────────────────

  if (me === undefined) {
    return <section className="max-w-3xl mx-auto px-6 py-16 text-gray-400">Loading…</section>
  }

  if (me === null) {
    return (
      <section className="max-w-3xl mx-auto px-6 py-24 text-center">
        <h1 className="text-2xl font-bold mb-3">Sign in to use the Playground</h1>
        <p className="text-gray-500 mb-6 text-sm">Generations run against your own stored Anthropic key.</p>
        <Link
          href="/login"
          className="inline-block px-6 py-3 bg-teal-600 text-white text-sm font-medium rounded-lg hover:bg-teal-700"
        >
          Sign in
        </Link>
      </section>
    )
  }

  if (!activeKey) {
    return (
      <section className="max-w-3xl mx-auto px-6 py-16">
        <h1 className="text-3xl font-extrabold tracking-tight mb-2">Add an API key</h1>
        <p className="text-gray-500 text-sm mb-6">
          You need an active Anthropic key before you can generate. It is encrypted before storage.
        </p>
        <KeyManager onChange={loadKeys} />
      </section>
    )
  }

  // ─── Generator ───────────────────────────────────────────────────────────────

  return (
    <section className="max-w-3xl mx-auto px-6 py-16">
      <div className="flex items-start justify-between mb-8 gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight mb-2">Playground</h1>
          <p className="text-gray-500 text-sm">
            Signed in as {me.email} · using key{" "}
            <span className="font-mono">••••{activeKey.last4}</span>
          </p>
        </div>
        <Link href="/dashboard" className="text-sm text-teal-600 hover:text-teal-700">
          Dashboard →
        </Link>
      </div>

      {/* Model + effort */}
      <div className="flex gap-3 mb-6 flex-wrap">
        <div className="flex-1 min-w-[140px]">
          <label className="block text-sm font-medium mb-1.5">Model</label>
          <select
            value={model}
            onChange={(e) => onModelChange(e.target.value)}
            className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:border-teal-400"
          >
            {MODELS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex-1 min-w-[140px]">
          <label className="block text-sm font-medium mb-1.5">Effort</label>
          <select
            value={effort}
            onChange={(e) => setEffort(e.target.value)}
            className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:border-teal-400"
          >
            {efforts.map((e) => (
              <option key={e} value={e}>
                {e}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Prompt */}
      <label className="block text-sm font-medium mb-1.5">Prompt</label>
      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        rows={5}
        placeholder="Rewrite this paragraph to be punchier: ..."
        className="w-full mb-4 px-4 py-3 text-sm border border-gray-200 rounded-lg resize-y focus:outline-none focus:border-teal-400"
      />

      <div className="flex gap-3 mb-6">
        <button
          onClick={generate}
          disabled={loading}
          className="px-6 py-3 bg-teal-600 text-white text-sm font-medium rounded-lg hover:bg-teal-700 active:scale-95 transition-all disabled:opacity-50 disabled:active:scale-100"
        >
          {loading ? "Generating…" : "Generate"}
        </button>
        {loading && (
          <button
            onClick={() => abortRef.current?.abort()}
            className="px-6 py-3 border border-gray-200 text-sm rounded-lg hover:bg-gray-50 transition-all"
          >
            Stop
          </button>
        )}
      </div>

      {error && (
        <div className="mb-6 text-sm text-red-600 bg-red-50 border border-red-100 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {(output || loading) && (
        <div className="bg-gray-50 border border-gray-100 rounded-xl p-5 text-sm leading-relaxed whitespace-pre-wrap min-h-[120px]">
          {output || <span className="text-gray-400">Waiting for the model…</span>}
        </div>
      )}
    </section>
  )
}
