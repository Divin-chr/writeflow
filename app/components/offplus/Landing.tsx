"use client"

import Link from "next/link"
import dynamic from "next/dynamic"
import { useEffect, useRef, useState } from "react"
import gsap from "gsap"
import { useGSAP } from "@gsap/react"
import { SmoothScroll } from "./SmoothScroll"
import { Reveal } from "./Reveal"
import { useScrollScene } from "./useScrollScene"
import { Nav } from "./Nav"

const Scene = dynamic(() => import("./Scene"), { ssr: false })

// ── shared button styles ──────────────────────────────────────────────
const primaryBtn: React.CSSProperties = {
  display: "inline-block",
  background: "var(--accent)",
  color: "#06201d",
  fontSize: "var(--fs-overline)",
  textTransform: "uppercase",
  letterSpacing: "0.18em",
  fontWeight: 600,
  padding: "1rem 1.5rem",
  borderRadius: "2px",
}
const ghostBtn: React.CSSProperties = {
  display: "inline-block",
  border: "1px solid var(--line)",
  color: "var(--text)",
  fontSize: "var(--fs-overline)",
  textTransform: "uppercase",
  letterSpacing: "0.18em",
  padding: "1rem 1.5rem",
  borderRadius: "2px",
}

// ── Hero ──────────────────────────────────────────────────────────────
function Hero() {
  return (
    <section
      className="section"
      style={{ minHeight: "100svh", display: "flex", flexDirection: "column", justifyContent: "center" }}
    >
      <p className="overline" style={{ marginBottom: "2rem" }}>
        Writeflow — AI writing, refined
      </p>

      <Reveal as="h1" by="lines" className="display">
        {`Write faster.\nSound smarter.\nShip more.`}
      </Reveal>

      <div style={{ maxWidth: "52ch", marginTop: "2.5rem" }}>
        <Reveal as="p" by="lines" className="lead" delay={0.15}>
          Writeflow reads your intent and rewrites, expands, or tightens your copy in one keystroke — without sounding like a robot.
        </Reveal>
      </div>

      <div style={{ display: "flex", gap: "0.9rem", flexWrap: "wrap", marginTop: "3rem" }}>
        <Link href="/signup" style={primaryBtn}>
          Start writing free
        </Link>
        <Link href="/playground" style={ghostBtn}>
          See it in action ↗
        </Link>
      </div>

      <div className="overline" style={{ position: "absolute", bottom: "var(--gutter)", left: "var(--gutter)" }}>
        Scroll <span className="accent">↓</span>
      </div>
    </section>
  )
}

// ── Marquee ───────────────────────────────────────────────────────────
function Marquee() {
  const ref = useRef<HTMLDivElement>(null)
  const words = ["Rewrite", "Expand", "Tighten", "Tone shift", "Fix grammar", "Add a hook", "Summarize"]

  useGSAP(
    () => {
      const track = ref.current?.querySelector(".marquee-track")
      if (!track) return
      gsap.to(track, { xPercent: -50, repeat: -1, duration: 24, ease: "none" })
    },
    { scope: ref },
  )

  const strip = (
    <div style={{ display: "flex", gap: "3rem", paddingRight: "3rem", flexShrink: 0 }}>
      {words.map((w, i) => (
        <span
          key={i}
          className="h2"
          style={{ color: "transparent", WebkitTextStroke: "1px var(--line)", whiteSpace: "nowrap" }}
        >
          {w} <span className="accent" style={{ WebkitTextStroke: "0" }}>✦</span>
        </span>
      ))}
    </div>
  )

  return (
    <div ref={ref} style={{ background: "var(--bg)", borderBlock: "1px solid var(--line)", padding: "2.5rem 0", overflow: "hidden", position: "relative", zIndex: 1 }}>
      <div className="marquee-track" style={{ display: "flex", width: "max-content" }}>
        {strip}
        {strip}
      </div>
    </div>
  )
}

// ── Features (pinned horizontal scene) ────────────────────────────────
const FEATURES = [
  { n: "01", t: "Intent-aware rewrites", d: "It watches what you're trying to say and proposes sharper phrasing — not random synonyms." },
  { n: "02", t: "One-keystroke tone", d: "Formal, punchy, warm, terse — reshape a paragraph's tone without retyping a word." },
  { n: "03", t: "Ships in your voice", d: "Trained on your edits, it learns your cadence and stops sounding generic." },
  { n: "04", t: "Built for flow", d: "Inline, fast, and quiet. No context-switching, no clutter — just momentum." },
]

function Features() {
  const ref = useScrollScene(
    (tl) => {
      tl.to(".feat-track", {
        x: () => {
          const track = document.querySelector(".feat-track") as HTMLElement | null
          if (!track) return 0
          return -(track.scrollWidth - window.innerWidth + 40)
        },
        ease: "none",
      })
    },
    { end: "+=260%" },
  )

  return (
    <section
      id="features"
      ref={ref as React.Ref<HTMLElement>}
      style={{ height: "100svh", overflow: "hidden", background: "var(--bg)", display: "flex", flexDirection: "column", justifyContent: "center", position: "relative", zIndex: 1 }}
    >
      <p className="overline" style={{ paddingInline: "var(--gutter)", marginBottom: "2.5rem" }}>
        What it does — drag through
      </p>
      <div className="feat-track" style={{ display: "flex", gap: "var(--gutter)", paddingInline: "var(--gutter)", width: "max-content" }}>
        {FEATURES.map((f) => (
          <article
            key={f.n}
            style={{
              width: "clamp(300px, 76vw, 560px)",
              flexShrink: 0,
              border: "1px solid var(--line)",
              background: "var(--surface)",
              borderRadius: "3px",
              padding: "clamp(2rem, 4vw, 3.5rem)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              minHeight: "clamp(340px, 52vh, 460px)",
            }}
          >
            <span className="display" style={{ fontSize: "clamp(3rem, 7vw, 6rem)", color: "var(--accent)", lineHeight: 1 }}>
              {f.n}
            </span>
            <div>
              <h3 className="h2" style={{ fontSize: "clamp(1.6rem, 3vw, 2.4rem)", marginBottom: "1rem" }}>
                {f.t}
              </h3>
              <p className="lead" style={{ fontSize: "var(--fs-body)" }}>
                {f.d}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

// ── Pricing ───────────────────────────────────────────────────────────
const PLANS = [
  { name: "Free", price: "$0", note: "For trying it out", features: ["20 rewrites / day", "1 project", "Core tones"], cta: "Start free", featured: false },
  { name: "Pro", price: "$12", note: "For daily writers", features: ["Unlimited rewrites", "All tones", "Voice training", "Priority speed"], cta: "Go Pro", featured: true },
  { name: "Team", price: "$29", note: "For teams", features: ["Everything in Pro", "Shared voice", "Admin controls", "SSO"], cta: "Contact us", featured: false },
]

function Pricing() {
  return (
    <section id="pricing" className="section" style={{ background: "var(--bg)" }}>
      <p className="overline" style={{ marginBottom: "1.5rem" }}>
        Pricing
      </p>
      <Reveal as="h2" by="lines" className="h2" delay={0}>
        {`Simple plans.\nNo lock-in.`}
      </Reveal>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", gap: "var(--gutter)", marginTop: "4rem" }}>
        {PLANS.map((p) => (
          <div
            key={p.name}
            style={{
              border: p.featured ? "1px solid var(--accent)" : "1px solid var(--line)",
              background: p.featured ? "color-mix(in srgb, var(--accent) 7%, var(--surface))" : "var(--surface)",
              borderRadius: "3px",
              padding: "2.5rem 2rem",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <span className="overline" style={{ color: p.featured ? "var(--accent)" : "var(--muted)" }}>
                {p.name}
              </span>
              {p.featured && <span className="overline accent">Popular</span>}
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: "0.4rem", margin: "1.2rem 0 0.3rem" }}>
              <span className="display" style={{ fontSize: "clamp(2.4rem, 5vw, 3.4rem)" }}>
                {p.price}
              </span>
              <span className="overline">/ mo</span>
            </div>
            <p className="lead" style={{ fontSize: "var(--fs-body)", marginBottom: "1.8rem" }}>
              {p.note}
            </p>
            <ul style={{ listStyle: "none", padding: 0, margin: "0 0 2rem", display: "flex", flexDirection: "column", gap: "0.7rem", flex: 1 }}>
              {p.features.map((f) => (
                <li key={f} style={{ fontSize: "var(--fs-body)", color: "var(--text)", display: "flex", gap: "0.6rem" }}>
                  <span className="accent">—</span> {f}
                </li>
              ))}
            </ul>
            <Link href="/signup" style={p.featured ? primaryBtn : ghostBtn}>
              {p.cta}
            </Link>
          </div>
        ))}
      </div>
    </section>
  )
}

// ── Testimonials ──────────────────────────────────────────────────────
const QUOTES = [
  { q: "I used to spend an hour editing my newsletter. Now it takes fifteen minutes — and it reads better.", n: "Amara K.", r: "Newsletter creator" },
  { q: "Our whole content team writes in the same voice now. Clients have noticed — in a good way.", n: "Jordan M.", r: "Head of content" },
  { q: "Finally an AI tool that doesn't make everything sound like a LinkedIn post. It sounds like me.", n: "Rania P.", r: "Founder" },
]

function Testimonials() {
  return (
    <section className="section" style={{ background: "var(--bg)" }}>
      <p className="overline" style={{ marginBottom: "1.5rem" }}>
        Loved by writers
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))", gap: "var(--gutter)", marginTop: "2rem" }}>
        {QUOTES.map((t, i) => (
          <Reveal key={i} as="blockquote" by="lines" delay={i * 0.08} className="lead">
            {`“${t.q}” — ${t.n}, ${t.r}`}
          </Reveal>
        ))}
      </div>
    </section>
  )
}

// ── Footer CTA ────────────────────────────────────────────────────────
function FooterCTA() {
  return (
    <section
      className="section"
      style={{ textAlign: "center", background: "radial-gradient(120% 80% at 50% 120%, color-mix(in srgb, var(--accent) 14%, var(--bg)) 0%, var(--bg) 60%)" }}
    >
      <Reveal as="h2" by="chars" className="display" delay={0}>
        Start writing free
      </Reveal>
      <p className="lead" style={{ margin: "1.6rem auto 2.6rem", maxWidth: "40ch" }}>
        Join thousands of writers who ship sharper copy, faster. No card required.
      </p>
      <Link href="/signup" style={primaryBtn}>
        Create your account
      </Link>
      <div className="overline" style={{ marginTop: "5rem", display: "flex", gap: "1.5rem", justifyContent: "center", flexWrap: "wrap" }}>
        <span>© {new Date().getFullYear()} Writeflow</span>
        <Link href="/login" style={{ color: "var(--muted)" }}>Sign in</Link>
        <a href="#features" style={{ color: "var(--muted)" }}>Features</a>
        <a href="#pricing" style={{ color: "var(--muted)" }}>Pricing</a>
      </div>
    </section>
  )
}

// ── Composition ───────────────────────────────────────────────────────
export default function Landing() {
  const [webgl, setWebgl] = useState(false)

  useEffect(() => {
    ;(async () => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      let ok = false
      try {
        const c = document.createElement("canvas")
        ok = !!(c.getContext("webgl2") || c.getContext("webgl"))
      } catch {
        ok = false
      }
      setWebgl(ok && !reduced)
    })()
  }, [])

  return (
    <div className="offplus">
      {webgl && <Scene />}
      <SmoothScroll>
        <Nav />
        <main>
          <Hero />
          <Marquee />
          <Features />
          <Pricing />
          <Testimonials />
          <FooterCTA />
        </main>
      </SmoothScroll>
    </div>
  )
}
