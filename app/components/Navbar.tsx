import Link from "next/link"

export default function Navbar() {
  return (
    <nav className="flex items-center justify-between px-8 py-4 border-b border-gray-100">
      
      {/* Logo */}
      <div className="font-bold text-xl tracking-tight">
        Write<span className="text-teal-600">flow</span>
      </div>

      {/* Nav Links */}
      <div className="flex items-center gap-6">
        <a href="#features" className="text-sm text-gray-500 hover:text-gray-900">
          Features
        </a>
        <a href="#pricing" className="text-sm text-gray-500 hover:text-gray-900">
          Pricing
        </a>
        <a href="#" className="text-sm text-gray-500 hover:text-gray-900">
          Blog
        </a>

        {/* Buttons */}
        <Link
          href="/login"
          className="text-sm px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50"
        >
          Log in
        </Link>
        <Link
          href="/login"
          className="text-sm px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700"
        >
          Get started
        </Link>
      </div>
    </nav>
  )
}