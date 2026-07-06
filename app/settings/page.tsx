import Link from "next/link"
import SecuritySettings from "../components/SecuritySettings"

export default function SettingsPage() {
  return (
    <main>
      <header className="flex items-center justify-between px-8 py-4 border-b border-gray-100">
        <Link href="/dashboard" className="font-bold text-xl tracking-tight">
          Write<span className="text-teal-600">flow</span>
        </Link>
        <Link href="/dashboard" className="text-sm text-gray-500 hover:text-gray-900">
          ← Dashboard
        </Link>
      </header>
      <SecuritySettings />
    </main>
  )
}
