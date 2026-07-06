"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import AdminDashboard from "./AdminDashboard"
import DeveloperDashboard from "./DeveloperDashboard"

type Me = { email: string; role: string; name: string | null }

export default function Dashboard() {
  const router = useRouter()
  const [me, setMe] = useState<Me | null | undefined>(undefined)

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

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" })
    router.push("/login")
  }

  if (!me) return <div className="px-8 py-16 text-gray-400">Loading…</div>

  return (
    <div>
      <header className="flex items-center justify-between px-8 py-4 border-b border-gray-100">
        <div className="font-bold text-xl tracking-tight">
          Write<span className="text-teal-600">flow</span>
          <span className="ml-2 text-sm font-normal text-gray-400">/ {me.role.toLowerCase()}</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/playground" className="text-sm text-gray-500 hover:text-gray-900">
            Playground
          </Link>
          <Link href="/settings" className="text-sm text-gray-500 hover:text-gray-900">
            Security
          </Link>
          <span className="text-sm text-gray-500">{me.email}</span>
          <button
            onClick={logout}
            className="text-sm px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50"
          >
            Log out
          </button>
        </div>
      </header>

      {me.role === "ADMIN" ? <AdminDashboard /> : <DeveloperDashboard />}
    </div>
  )
}
