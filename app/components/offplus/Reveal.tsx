"use client"

/**
 * Reveal — the signature masked split-text entrance. Text is split into
 * lines/words/chars, clipped behind a mask, and rises into view with a stagger.
 */

import { createElement, useRef, type ElementType, type ReactNode } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { SplitText } from "gsap/SplitText"
import { useGSAP } from "@gsap/react"

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText)

type RevealProps = {
  children: ReactNode
  as?: ElementType
  by?: "lines" | "words" | "chars"
  delay?: number
  className?: string
}

export function Reveal({ children, as: Tag = "div", by = "lines", delay = 0, className }: RevealProps) {
  const ref = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const el = ref.current
      if (!el) return
      const mm = gsap.matchMedia()
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const split = new SplitText(el, { type: by, mask: by, linesClass: "reveal-line" })
        gsap.set(el, { opacity: 1 })
        gsap.from(split[by], {
          yPercent: 110,
          duration: 1,
          ease: "expo.out",
          stagger: by === "chars" ? 0.02 : 0.08,
          delay,
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        })
        return () => split.revert()
      })
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(el, { opacity: 1 })
      })
      return () => mm.revert()
    },
    { scope: ref, dependencies: [by] },
  )

  // createElement so a polymorphic Tag doesn't trip TS children inference
  return createElement(
    Tag,
    // eslint-disable-next-line react-hooks/refs -- ref is forwarded to the DOM node, not read during render
    { ref: ref as React.Ref<HTMLElement>, className, style: { opacity: 0 } },
    children,
  )
}
