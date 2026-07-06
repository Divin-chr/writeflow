"use client"

import { useEffect, useState } from "react"
import KeyManager from "./KeyManager"

interface UsageLog {
  id: string
  model: string
  effort: string | null
  status: "SUCCESS" | "ERROR" | "REFUSAL"
  inputTokens: number | null
  outputTokens: number | null
  latencyMs: number | null
  errorMessage: string | null
  createdAt: string
}

const STATUS_STYLE: Record<UsageLog["status"], string> = {
  SUCCESS: "text-green-600 bg-green-50",
  ERROR: "text-red-600 bg-red-50",
  REFUSAL: "text-amber-600 bg-amber-50",
}

export default function DeveloperDashboard() {
  const [logs, setLogs] = useState<UsageLog[] | null>(null)

  async function loadLogs() {
    const res = await fetch("/api/dev/logs")
    if (res.ok) setLogs((await res.json()).logs)
  }
  useEffect(() => {
    ;(async () => {
      await loadLogs()
    })()
  }, [])

  return (
    <div className="max-w-5xl mx-auto px-8 py-10 space-y-12">
      <section>
        <h2 className="text-lg font-bold mb-4">Your API keys</h2>
        <KeyManager />
      </section>

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">Usage logs</h2>
          <button onClick={loadLogs} className="text-sm text-teal-600 hover:text-teal-700">
            Refresh
          </button>
        </div>
        <div className="overflow-x-auto border border-gray-100 rounded-lg">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-left">
              <tr>
                <th className="px-4 py-2.5 font-medium">When</th>
                <th className="px-4 py-2.5 font-medium">Model</th>
                <th className="px-4 py-2.5 font-medium">Effort</th>
                <th className="px-4 py-2.5 font-medium">Status</th>
                <th className="px-4 py-2.5 font-medium">In</th>
                <th className="px-4 py-2.5 font-medium">Out</th>
                <th className="px-4 py-2.5 font-medium">Latency</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {logs === null ? (
                <tr>
                  <td colSpan={7} className="px-4 py-6 text-gray-400">
                    Loading…
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-6 text-gray-400">
                    No generations yet.
                  </td>
                </tr>
              ) : (
                logs.map((l) => (
                  <tr key={l.id}>
                    <td className="px-4 py-2.5 text-gray-500 whitespace-nowrap">
                      {new Date(l.createdAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-xs">{l.model}</td>
                    <td className="px-4 py-2.5">{l.effort ?? "—"}</td>
                    <td className="px-4 py-2.5">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_STYLE[l.status]}`}>
                        {l.status.toLowerCase()}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-gray-500">{l.inputTokens ?? "—"}</td>
                    <td className="px-4 py-2.5 text-gray-500">{l.outputTokens ?? "—"}</td>
                    <td className="px-4 py-2.5 text-gray-500">
                      {l.latencyMs != null ? `${l.latencyMs} ms` : "—"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
