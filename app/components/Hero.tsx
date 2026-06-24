export default function Hero() {
  return (
    <section className="flex flex-col items-center text-center px-6 py-24 max-w-3xl mx-auto">

      {/* Eyebrow badge */}
      <div className="flex items-center gap-2 text-xs font-medium text-purple-600 bg-purple-50 px-4 py-1.5 rounded-full mb-6">
        ✦ AI writing, finally done right
      </div>

      {/* Main headline */}
      <h1 className="text-5xl font-extrabold tracking-tight leading-tight mb-5">
        Write faster.{" "}
        <span className="text-purple-600">Sound smarter.</span>{" "}
        Ship more.
      </h1>

      {/* Subheadline */}
      <p className="text-lg text-gray-500 leading-relaxed max-w-xl mb-8">
        Writeflow watches your intent and rewrites, expands, or tightens 
        your copy in one keystroke — without sounding like a robot.
      </p>

      {/* CTA Buttons */}
      <div className="flex gap-3 flex-wrap justify-center mb-16">
        <button className="px-6 py-3 bg-purple-600 text-white text-sm font-medium rounded-lg hover:bg-purple-700 active:scale-95 transition-all">
          Start writing free
        </button>
        <button className="px-6 py-3 border border-gray-200 text-sm rounded-lg hover:bg-gray-50 transition-all flex items-center gap-2">
          ▶ See it in action
        </button>
      </div>

      {/* Product Demo Mockup */}
      <div className="w-full bg-gray-50 border border-gray-100 rounded-xl p-6 text-left">
        
        {/* Fake window dots */}
        <div className="flex gap-1.5 mb-4">
          <div className="w-2.5 h-2.5 rounded-full bg-gray-200"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-gray-200"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-gray-200"></div>
        </div>

        {/* Editor content */}
        <div className="bg-white border border-gray-100 rounded-lg p-4 text-sm text-gray-500 leading-relaxed">
          <strong className="text-gray-800">
            Our product helps teams write better emails faster
          </strong>{" "}
          and makes sure everyone is on the same page when it comes 
          to communication.

          {/* AI suggestion */}
          <div className="inline-block mt-3 bg-purple-50 text-purple-700 text-xs px-3 py-1.5 rounded-lg cursor-pointer hover:bg-purple-100 transition-colors">
            ✦ Suggested: "Cut through inbox noise — Writeflow helps teams write sharper, faster, together."
          </div>
        </div>

        {/* Tone chips */}
        <div className="flex gap-2 mt-4 flex-wrap">
          {["Make it shorter", "More persuasive", "Formal tone", "Fix grammar", "Add a hook"].map((chip) => (
            <span
              key={chip}
              className="text-xs px-3 py-1.5 border border-gray-200 rounded-full text-gray-500 cursor-pointer hover:border-purple-400 hover:text-purple-600 transition-colors"
            >
              {chip}
            </span>
          ))}
        </div>

      </div>
    </section>
  )
}