"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"

export default function SignupForm() {
  const router = useRouter()
  const [step, setStep] = useState<"details" | "code">("details")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [code, setCode] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  async function submitDetails(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    if (password.length < 10) {
      setError("Password must be at least 10 characters.")
      return
    }
    setBusy(true)
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.error ?? "Sign-up failed.")
        return
      }
      // Account created; a verification code was emailed. Confirm it to finish.
      setStep("code")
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
      router.push("/dashboard")
      router.refresh()
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="max-w-sm mx-auto px-6 py-24">
      <h1 className="text-3xl font-extrabold tracking-tight mb-1">
        Create your <span className="text-teal-600">Writeflow</span> account
      </h1>
      <p className="text-gray-500 text-sm mb-8">
        {step === "details"
          ? "Free to start. No card required."
          : `Enter the 6-digit code we emailed to ${email}.`}
      </p>

      {step === "details" ? (
        <form onSubmit={submitDetails}>
          <label className="block text-sm font-medium mb-1.5">Name (optional)</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full mb-4 px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-teal-400"
          />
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
            placeholder="At least 10 characters"
            className="w-full mb-6 px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-teal-400"
          />
          {error && <p className="text-sm text-red-600 mb-4">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="w-full px-6 py-3 bg-teal-600 text-white text-sm font-medium rounded-lg hover:bg-teal-700 active:scale-95 transition-all disabled:opacity-50"
          >
            {busy ? "Creating account…" : "Create account"}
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
            {busy ? "Verifying…" : "Verify & continue"}
          </button>
        </form>
      )}

      {step === "details" && (
        <p className="text-sm text-gray-500 mt-6 text-center">
          Already have an account?{" "}
          <Link href="/login" className="text-teal-600 hover:text-teal-700">
            Sign in
          </Link>
        </p>
      )}
    </section>
  )
}
