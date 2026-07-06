"use client"

import { useEffect, useState } from "react"

export interface ApiKeyRow {
  id: string
  label: string
  last4: string
  revoked: boolean
  lastUsedAt: string | null
  createdAt: string
}

// Self-contained key manager: lists, adds, and revokes the caller's own keys.
// Calls onChange() after any mutation so a parent (e.g. Playground) can react.
export default function KeyManager({ onChange }: { onChange?: () => void }) {
  const [keys, setKeys] = useState<ApiKeyRow[] | null>(null)
  const [newKey, setNewKey] = useState("")
  const [label, setLabel] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  async function load() {
    const res = await fetch("/api/dev/keys")
    if (res.ok) setKeys((await res.json()).keys)
  }
  useEffect(() => {
    ;(async () => {
      await load()
    })()
  }, [])

  async function addKey() {
    setError("")
    if (!newKey.startsWith("sk-ant-")) return setError("Key must start with sk-ant-.")
    setBusy(true)
    try {
      const res = await fetch("/api/dev/keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: newKey.trim(), label: label.trim() || undefined }),
      })
      if (!res.ok) {
        setError((await res.json()).error ?? "Failed to add key.")
        return
      }
      setNewKey("")
      setLabel("")
      await load()
      onChange?.()
    } finally {
      setBusy(false)
    }
  }

  async function revoke(id: string) {
    await fetch(`/api/dev/keys/${id}`, { method: "DELETE" })
    await load()
    onChange?.()
  }

  return (
    <div>
      {/* Add key */}
      <div className="flex gap-2 mb-4 flex-wrap">
        <input
          type="password"
          value={newKey}
          onChange={(e) => setNewKey(e.target.value)}
          placeholder="sk-ant-..."
          autoComplete="off"
          className="flex-1 min-w-[220px] px-4 py-2.5 text-sm border border-gray-200 rounded-lg font-mono focus:outline-none focus:border-teal-400"
        />
        <input
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="Label (optional)"
          className="w-40 px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-teal-400"
        />
        <button
          onClick={addKey}
          disabled={busy}
          className="px-5 py-2.5 bg-teal-600 text-white text-sm font-medium rounded-lg hover:bg-teal-700 active:scale-95 transition-all disabled:opacity-50"
        >
          Add key
        </button>
      </div>
      {error && <p className="text-sm text-red-600 mb-4">{error}</p>}

      {/* List */}
      {keys === null ? (
        <p className="text-sm text-gray-400">Loading keys…</p>
      ) : keys.length === 0 ? (
        <p className="text-sm text-gray-400">No keys yet. Add one above to start generating.</p>
      ) : (
        <ul className="divide-y divide-gray-100 border border-gray-100 rounded-lg">
          {keys.map((k) => (
            <li key={k.id} className="flex items-center justify-between px-4 py-3 text-sm">
              <div>
                <span className="font-medium">{k.label}</span>{" "}
                <span className="font-mono text-gray-400">••••{k.last4}</span>
                {k.revoked && (
                  <span className="ml-2 text-xs text-red-500 bg-red-50 px-2 py-0.5 rounded-full">
                    revoked
                  </span>
                )}
                <div className="text-xs text-gray-400 mt-0.5">
                  {k.lastUsedAt ? `Last used ${new Date(k.lastUsedAt).toLocaleString()}` : "Never used"}
                </div>
              </div>
              {!k.revoked && (
                <button
                  onClick={() => revoke(k.id)}
                  className="text-xs px-3 py-1.5 border border-gray-200 rounded-lg text-gray-500 hover:border-red-300 hover:text-red-600 transition-colors"
                >
                  Revoke
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
