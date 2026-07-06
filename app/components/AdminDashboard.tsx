"use client"

import { useEffect, useState } from "react"

interface AdminUser {
  id: string
  email: string
  name: string | null
  role: "ADMIN" | "DEVELOPER"
  status: "ACTIVE" | "INVITED" | "SUSPENDED"
  createdAt: string
  lastLoginAt: string | null
  _count: { apiKeys: number; usageLogs: number }
}

interface AuditLog {
  id: string
  action: string
  actor: { email: string } | null
  targetType: string | null
  targetId: string | null
  ipAddress: string | null
  createdAt: string
}

interface UsageLog {
  id: string
  model: string
  status: string
  inputTokens: number | null
  outputTokens: number | null
  latencyMs: number | null
  user: { email: string }
  createdAt: string
}

export default function AdminDashboard() {
  const [users, setUsers] = useState<AdminUser[] | null>(null)
  const [tab, setTab] = useState<"audit" | "usage">("audit")
  const [logs, setLogs] = useState<(AuditLog | UsageLog)[] | null>(null)

  async function loadUsers() {
    const res = await fetch("/api/admin/users")
    if (res.ok) setUsers((await res.json()).users)
  }
  async function loadLogs(type: "audit" | "usage") {
    const res = await fetch(`/api/admin/logs?type=${type}`)
    if (res.ok) setLogs((await res.json()).logs)
  }

  useEffect(() => {
    ;(async () => {
      await loadUsers()
    })()
  }, [])
  useEffect(() => {
    ;(async () => {
      await loadLogs(tab)
    })()
  }, [tab])

  async function patchUser(id: string, body: Record<string, string>) {
    const res = await fetch(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
    if (res.ok) await loadUsers()
  }

  return (
    <div className="max-w-6xl mx-auto px-8 py-10 space-y-12">
      {/* Users */}
      <section>
        <h2 className="text-lg font-bold mb-4">Users</h2>
        <div className="overflow-x-auto border border-gray-100 rounded-lg">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-left">
              <tr>
                <th className="px-4 py-2.5 font-medium">Email</th>
                <th className="px-4 py-2.5 font-medium">Role</th>
                <th className="px-4 py-2.5 font-medium">Status</th>
                <th className="px-4 py-2.5 font-medium">Keys</th>
                <th className="px-4 py-2.5 font-medium">Gens</th>
                <th className="px-4 py-2.5 font-medium">Last login</th>
                <th className="px-4 py-2.5 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users === null ? (
                <tr>
                  <td colSpan={7} className="px-4 py-6 text-gray-400">
                    Loading…
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-4 py-2.5">{u.email}</td>
                    <td className="px-4 py-2.5">{u.role.toLowerCase()}</td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full ${
                          u.status === "SUSPENDED"
                            ? "text-red-600 bg-red-50"
                            : "text-green-600 bg-green-50"
                        }`}
                      >
                        {u.status.toLowerCase()}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-gray-500">{u._count.apiKeys}</td>
                    <td className="px-4 py-2.5 text-gray-500">{u._count.usageLogs}</td>
                    <td className="px-4 py-2.5 text-gray-500 whitespace-nowrap">
                      {u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleDateString() : "—"}
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex gap-2">
                        <button
                          onClick={() =>
                            patchUser(u.id, {
                              role: u.role === "ADMIN" ? "DEVELOPER" : "ADMIN",
                            })
                          }
                          className="text-xs px-2.5 py-1 border border-gray-200 rounded-lg hover:bg-gray-50 whitespace-nowrap"
                        >
                          {u.role === "ADMIN" ? "Make dev" : "Make admin"}
                        </button>
                        <button
                          onClick={() =>
                            patchUser(u.id, {
                              status: u.status === "SUSPENDED" ? "ACTIVE" : "SUSPENDED",
                            })
                          }
                          className="text-xs px-2.5 py-1 border border-gray-200 rounded-lg hover:bg-gray-50 whitespace-nowrap"
                        >
                          {u.status === "SUSPENDED" ? "Activate" : "Suspend"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Logs */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <h2 className="text-lg font-bold mr-2">Logs</h2>
          {(["audit", "usage"] as const).map((t) => (
            <button
              key={t}
              onClick={() => {
                // Clear first so the renderer never sees the other tab's shape.
                setLogs(null)
                setTab(t)
              }}
              className={`text-sm px-3 py-1.5 rounded-lg ${
                tab === t
                  ? "bg-teal-600 text-white"
                  : "border border-gray-200 text-gray-500 hover:bg-gray-50"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="overflow-x-auto border border-gray-100 rounded-lg">
          <table className="w-full text-sm">
            <tbody className="divide-y divide-gray-100">
              {logs === null ? (
                <tr>
                  <td className="px-4 py-6 text-gray-400">Loading…</td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td className="px-4 py-6 text-gray-400">No entries.</td>
                </tr>
              ) : tab === "audit" ? (
                (logs as AuditLog[]).map((l) => (
                  <tr key={l.id}>
                    <td className="px-4 py-2.5 text-gray-500 whitespace-nowrap w-40">
                      {new Date(l.createdAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-2.5 font-medium whitespace-nowrap">{l.action}</td>
                    <td className="px-4 py-2.5 text-gray-500">{l.actor?.email ?? "system"}</td>
                    <td className="px-4 py-2.5 text-gray-400 text-xs">
                      {l.targetType ? `${l.targetType}:${l.targetId ?? ""}` : ""}
                    </td>
                    <td className="px-4 py-2.5 text-gray-400 text-xs">{l.ipAddress ?? ""}</td>
                  </tr>
                ))
              ) : (
                (logs as UsageLog[]).map((l) => (
                  <tr key={l.id}>
                    <td className="px-4 py-2.5 text-gray-500 whitespace-nowrap w-40">
                      {new Date(l.createdAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-2.5 text-gray-500">{l.user.email}</td>
                    <td className="px-4 py-2.5 font-mono text-xs">{l.model}</td>
                    <td className="px-4 py-2.5">{l.status.toLowerCase()}</td>
                    <td className="px-4 py-2.5 text-gray-500 text-xs">
                      {l.inputTokens ?? "—"} / {l.outputTokens ?? "—"} tok
                    </td>
                    <td className="px-4 py-2.5 text-gray-500 text-xs">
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
