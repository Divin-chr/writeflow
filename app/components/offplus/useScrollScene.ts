"use client"

/**
 * useScrollScene — pin a section and scrub a GSAP timeline to its scroll.
 * The section holds while its contents move, tied 1:1 to scroll position.
 */

import { useRef } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useGSAP } from "@gsap/react"

gsap.registerPlugin(useGSAP, ScrollTrigger)

type SceneOptions = {
  end?: string
  scrub?: number | boolean
  start?: string
  pin?: boolean
  /** Only run the scene when this media query matches. Lets callers
   *  opt out on small screens where pinned/horizontal scrubbing feels off. */
  media?: string
}

type Build = (tl: gsap.core.Timeline, g: typeof gsap) => void

export function useScrollScene(build: Build, opts: SceneOptions = {}) {
  const ref = useRef<HTMLElement>(null)
  const {
    end = "+=200%",
    scrub = 1,
    start = "top top",
    pin = true,
    media = "(prefers-reduced-motion: no-preference)",
  } = opts

  useGSAP(
    () => {
      if (!ref.current) return
      const mm = gsap.matchMedia()
      mm.add(media, () => {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: ref.current, start, end, pin, scrub, anticipatePin: 1 },
        })
        build(tl, gsap)
        return () => tl.kill()
      })
      return () => mm.revert()
    },
    { scope: ref },
  )

  return ref
}
