"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"

export default function LoginForm() {
  const router = useRouter()
  const [step, setStep] = useState<"password" | "code">("password")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [code, setCode] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  function finish() {
    router.push("/dashboard")
    router.refresh()
  }

  async function submitPassword(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setBusy(true)
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.error ?? "Login failed.")
        return
      }
      if (data.mfaRequired) {
        setStep("code") // a code was emailed; collect it next
        return
      }
      finish()
    } finally {
      setBusy(false)
    }
  }

  async function submitCode(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setBusy(true)
    try {
      const res = await fetch("/api/auth/login/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.error ?? "Verification failed.")
        return
      }
      finish()
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="max-w-sm mx-auto px-6 py-24">
      <h1 className="text-3xl font-extrabold tracking-tight mb-1">
        Write<span className="text-teal-600">flow</span>
      </h1>
      <p className="text-gray-500 text-sm mb-8">
        {step === "password" ? "Sign in to your account." : "Enter the code we emailed you."}
      </p>

      {step === "password" ? (
        <form onSubmit={submitPassword}>
          <label className="block text-sm font-medium mb-1.5">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full mb-4 px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-teal-400"
          />
          <label className="block text-sm font-medium mb-1.5">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full mb-6 px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-teal-400"
          />
          {error && <p className="text-sm text-red-600 mb-4">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="w-full px-6 py-3 bg-teal-600 text-white text-sm font-medium rounded-lg hover:bg-teal-700 active:scale-95 transition-all disabled:opacity-50"
          >
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>
      ) : (
        <form onSubmit={submitCode}>
          <label className="block text-sm font-medium mb-1.5">6-digit code</label>
          <input
            inputMode="numeric"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            placeholder="123456"
            autoFocus
            className="w-full mb-6 px-4 py-2.5 text-sm border border-gray-200 rounded-lg font-mono tracking-widest focus:outline-none focus:border-teal-400"
          />
          {error && <p className="text-sm text-red-600 mb-4">{error}</p>}
          <button
            type="submit"
            disabled={busy || code.length !== 6}
            className="w-full px-6 py-3 bg-teal-600 text-white text-sm font-medium rounded-lg hover:bg-teal-700 active:scale-95 transition-all disabled:opacity-50"
          >
            {busy ? "Verifying…" : "Verify & sign in"}
          </button>
        </form>
      )}

      {step === "password" && (
        <p className="text-sm text-gray-500 mt-6 text-center">
          No account?{" "}
          <Link href="/signup" className="text-teal-600 hover:text-teal-700">
            Sign up
          </Link>
        </p>
      )}
    </section>
  )
}
