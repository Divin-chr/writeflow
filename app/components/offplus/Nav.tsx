"use client"

import Link from "next/link"
import { useRef } from "react"
import gsap from "gsap"
import { useGSAP } from "@gsap/react"

export function Nav() {
  const ref = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      gsap.from(".nav-item", {
        y: -24,
        opacity: 0,
        duration: 1,
        ease: "expo.out",
        stagger: 0.08,
        delay: 0.2,
      })
    },
    { scope: ref },
  )

  return (
    <nav
      ref={ref}
      style={{
        position: "fixed",
        inset: "0 0 auto 0",
        zIndex: 20,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "1.4rem var(--gutter)",
      }}
    >
      <Link
        href="/"
        className="nav-item"
        style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.25rem", letterSpacing: "-0.02em", color: "var(--text)" }}
      >
        Write<span className="accent">flow</span>
      </Link>

      <div className="nav-actions" style={{ display: "flex", alignItems: "center", gap: "clamp(1rem, 2.5vw, 2.5rem)" }}>
        <a href="#features" className="nav-item nav-collapse overline" style={{ color: "var(--muted)" }}>
          Features
        </a>
        <a href="#pricing" className="nav-item nav-collapse overline" style={{ color: "var(--muted)" }}>
          Pricing
        </a>
        <Link href="/login" className="nav-item overline" style={{ color: "var(--text)" }}>
          Sign in
        </Link>
        <Link
          href="/signup"
          className="nav-item"
          style={{
            fontSize: "var(--fs-overline)",
            textTransform: "uppercase",
            letterSpacing: "0.18em",
            color: "#06201d",
            background: "var(--accent)",
            padding: "0.7rem 1.1rem",
            borderRadius: "2px",
            fontWeight: 600,
          }}
        >
          Start free
        </Link>
      </div>
    </nav>
  )
}
