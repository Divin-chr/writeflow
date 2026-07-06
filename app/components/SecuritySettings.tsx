"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"

type Me = { email: string }

export default function SecuritySettings() {
  const router = useRouter()
  const [me, setMe] = useState<Me | null | undefined>(undefined)
  const [msg, setMsg] = useState("")
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    ;(async () => {
      const res = await fetch("/api/auth/me")
      if (res.status === 401) {
        router.push("/login")
        return
      }
      setMe((await res.json()).user)
    })()
  }, [router])

  async function logoutEverywhere() {
    setMsg("")
    setBusy(true)
    try {
      const res = await fetch("/api/auth/sessions/revoke-all", { method: "POST" })
      const data = await res.json().catch(() => ({}))
      setMsg(`Signed out of ${data.revoked ?? 0} other session(s).`)
    } finally {
      setBusy(false)
    }
  }

  if (!me) return <div className="px-8 py-16 text-gray-400">Loading…</div>

  return (
    <section className="max-w-2xl mx-auto px-6 py-12 space-y-10">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight mb-1">Security</h1>
        <p className="text-gray-500 text-sm">{me.email}</p>
      </div>

      {/* MFA — mandatory */}
      <div className="border border-gray-100 rounded-xl p-5">
        <div className="flex items-center justify-between mb-1">
          <h2 className="font-bold">Two-factor authentication</h2>
          <span className="text-xs px-2 py-0.5 rounded-full text-green-600 bg-green-50">
            Required
          </span>
        </div>
        <p className="text-sm text-gray-500">
          Every sign-in is protected with a one-time code emailed to{" "}
          <span className="font-medium">{me.email}</span>. Two-factor authentication is required on
          all accounts and can&apos;t be turned off.
        </p>
      </div>

      {/* Sessions */}
      <div className="border border-gray-100 rounded-xl p-5">
        <h2 className="font-bold mb-1">Active sessions</h2>
        <p className="text-sm text-gray-500 mb-4">
          Sign out everywhere except this device — useful if you suspect your account was accessed.
        </p>
        {msg && (
          <p className="text-sm text-green-700 bg-green-50 border border-green-100 px-4 py-3 rounded-lg mb-4">
            {msg}
          </p>
        )}
        <button
          onClick={logoutEverywhere}
          disabled={busy}
          className="px-5 py-2.5 border border-gray-200 text-sm rounded-lg hover:bg-gray-50 disabled:opacity-50"
        >
          Log out of other sessions
        </button>
      </div>
    </section>
  )
}
