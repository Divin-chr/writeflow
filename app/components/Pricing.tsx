const plans = [
  {
    name: "Free",
    price: "$0",
    description: "Great for trying Writeflow on personal projects.",
    features: ["50 rewrites / month", "3 tone modes", "Browser extension"],
    cta: "Get started free",
    featured: false,
  },
  {
    name: "Pro",
    price: "$19",
    description: "For writers and solopreneurs who publish daily.",
    features: [
      "Unlimited rewrites",
      "All tone modes",
      "Clarity score",
      "Notion + Docs integrations",
    ],
    cta: "Start Pro trial",
    featured: true,
  },
  {
    name: "Team",
    price: "$49",
    description: "Shared voice training and analytics for your whole team.",
    features: [
      "Everything in Pro",
      "Team voice training",
      "Usage analytics",
      "Priority support",
    ],
    cta: "Talk to sales",
    featured: false,
  },
]

export default function Pricing() {
  return (
    <section id="pricing" className="px-6 py-20 max-w-4xl mx-auto">

      {/* Section header */}
      <div className="mb-12">
        <p className="text-xs font-medium tracking-widest text-gray-400 uppercase mb-2">
          Pricing
        </p>
        <h2 className="text-3xl font-bold tracking-tight mb-3">
          Simple, honest pricing
        </h2>
        <p className="text-gray-500 text-base max-w-md leading-relaxed">
          No surprise usage fees. Pick what fits — upgrade or cancel any time.
        </p>
      </div>

      {/* Pricing grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={`rounded-xl p-6 border transition-all ${
              plan.featured
                ? "border-purple-500 border-2"
                : "border-gray-100"
            }`}
          >
            {/* Featured badge */}
            {plan.featured && (
              <span className="inline-block text-xs font-medium bg-purple-50 text-purple-600 px-3 py-1 rounded-full mb-4">
                Most popular
              </span>
            )}

            {/* Plan name & price */}
            <h3 className="text-lg font-bold tracking-tight mb-1">
              {plan.name}
            </h3>
            <div className="text-4xl font-bold tracking-tight mb-1">
              {plan.price}
              <span className="text-sm font-normal text-gray-400"> / mo</span>
            </div>
            <p className="text-sm text-gray-500 mb-5 leading-relaxed">
              {plan.description}
            </p>

            {/* Feature list */}
            <div className="space-y-2 mb-6">
              {plan.features.map((feat) => (
                <div key={feat} className="flex items-center gap-2 text-sm text-gray-500">
                  <span className="text-purple-500">✓</span>
                  {feat}
                </div>
              ))}
            </div>

            {/* CTA button */}
            <button
              className={`w-full py-2.5 text-sm font-medium rounded-lg transition-all ${
                plan.featured
                  ? "bg-purple-600 text-white hover:bg-purple-700"
                  : "border border-gray-200 hover:bg-gray-50"
              }`}
            >
              {plan.cta}
            </button>
          </div>
        ))}
      </div>

    </section>
  )
}