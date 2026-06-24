const features = [
  {
    icon: "⚡",
    title: "One-click rewrites",
    description: "Rephrase any sentence in your preferred tone without losing your original meaning.",
  },
  {
    icon: "🎛️",
    title: "Tone control",
    description: "Dial between casual, professional, persuasive, or empathetic — per paragraph.",
  },
  {
    icon: "👥",
    title: "Team voice",
    description: "Train Writeflow on your brand's past writing so every output stays on-brand.",
  },
  {
    icon: "📊",
    title: "Clarity score",
    description: "Real-time readability feedback tells you exactly where your writing loses readers.",
  },
  {
    icon: "🔒",
    title: "Private by default",
    description: "Your documents never train our models. What you write stays yours, full stop.",
  },
  {
    icon: "🔌",
    title: "Works everywhere",
    description: "Browser extension, Notion, Google Docs, and Slack — Writeflow follows your cursor.",
  },
]

export default function Features() {
  return (
    <section id="features" className="px-6 py-20 max-w-4xl mx-auto">

      {/* Section header */}
      <div className="mb-12">
        <p className="text-xs font-medium tracking-widest text-gray-400 uppercase mb-2">
          Features
        </p>
        <h2 className="text-3xl font-bold tracking-tight mb-3">
          Everything your writing needs
        </h2>
        <p className="text-gray-500 text-base max-w-md leading-relaxed">
          From first draft to final send — Writeflow covers every stage 
          of your writing workflow.
        </p>
      </div>

      {/* Feature grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {features.map((feature) => (
          <div
            key={feature.title}
            className="border border-gray-100 rounded-xl p-5 hover:border-purple-200 hover:shadow-sm transition-all"
          >
            {/* Icon */}
            <div className="w-9 h-9 bg-purple-50 rounded-lg flex items-center justify-center text-lg mb-4">
              {feature.icon}
            </div>

            {/* Text */}
            <h3 className="text-sm font-medium mb-1.5">{feature.title}</h3>
            <p className="text-sm text-gray-500 leading-relaxed">
              {feature.description}
            </p>
          </div>
        ))}
      </div>

    </section>
  )
}