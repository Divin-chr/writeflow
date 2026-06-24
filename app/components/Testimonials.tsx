const testimonials = [
  {
    quote:
      "I used to spend an hour editing my newsletter. Now it takes fifteen minutes — and it reads better.",
    name: "Amara K.",
    role: "Newsletter creator, 22k subscribers",
    initials: "AK",
  },
  {
    quote:
      "Our whole content team writes in the same voice now. Clients have noticed — in a good way.",
    name: "Jordan M.",
    role: "Head of content, B2B SaaS",
    initials: "JM",
  },
  {
    quote:
      "Finally an AI tool that doesn't make everything sound like a LinkedIn post. It actually sounds like me.",
    name: "Rania P.",
    role: "Freelance copywriter",
    initials: "RP",
  },
]

export default function Testimonials() {
  return (
    <section className="px-6 py-20 max-w-4xl mx-auto">

      {/* Section header */}
      <div className="mb-12">
        <p className="text-xs font-medium tracking-widest text-gray-400 uppercase mb-2">
          Testimonials
        </p>
        <h2 className="text-3xl font-bold tracking-tight">
          Loved by people who write for a living
        </h2>
      </div>

      {/* Testimonials grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {testimonials.map((t) => (
          <div
            key={t.name}
            className="bg-gray-50 rounded-xl p-5 flex flex-col justify-between"
          >
            {/* Quote */}
            <p className="text-sm text-gray-700 leading-relaxed mb-6">
              "{t.quote}"
            </p>

            {/* Author */}
            <div className="flex items-center gap-3">
              {/* Avatar circle */}
              <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-700 text-xs font-medium flex items-center justify-center flex-shrink-0">
                {t.initials}
              </div>
              <div>
                <div className="text-sm font-medium">{t.name}</div>
                <div className="text-xs text-gray-400">{t.role}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

    </section>
  )
}