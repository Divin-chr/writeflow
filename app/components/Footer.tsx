export default function Footer() {
  return (
    <>
      {/* Final CTA block */}
      <section className="mx-6 mb-16 bg-purple-50 rounded-2xl px-8 py-16 text-center">
        <h2 className="text-3xl font-extrabold tracking-tight text-purple-950 mb-3">
          Your best writing starts here.
        </h2>
        <p className="text-purple-600 text-base mb-6">
          Join 14,000 writers already using Writeflow. No card required.
        </p>
        <button className="px-7 py-3 bg-purple-900 text-white text-sm font-medium rounded-lg hover:bg-purple-950 transition-all active:scale-95">
          Start writing free
        </button>
      </section>

      {/* Footer */}
      <footer className="px-8 py-6 border-t border-gray-100 flex items-center justify-between flex-wrap gap-4 text-sm text-gray-400">
        <div className="font-bold text-gray-800">
          Write<span className="text-purple-600">flow</span>
        </div>
        <div className="flex gap-6">
          <a href="#" className="hover:text-gray-600 transition-colors">Privacy</a>
          <a href="#" className="hover:text-gray-600 transition-colors">Terms</a>
          <a href="#" className="hover:text-gray-600 transition-colors">Status</a>
          <a href="#" className="hover:text-gray-600 transition-colors">Twitter</a>
        </div>
        <div>© 2025 Writeflow, Inc.</div>
      </footer>
    </>
  )
}