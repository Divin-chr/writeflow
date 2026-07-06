"use client"

import { ReactLenis, useLenis, type LenisRef } from "lenis/react"
import { useEffect, useRef } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { scroll } from "./scroll-store"

gsap.registerPlugin(ScrollTrigger)

function ScrollBridge() {
  useLenis((lenis) => {
    ScrollTrigger.update()
    scroll.progress = lenis.progress
    scroll.velocity = lenis.velocity
  })
  return null
}

// Lenis inertial scroll wired to GSAP's ticker + ScrollTrigger. Wrap the page once.
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<LenisRef>(null)

  useEffect(() => {
    function update(time: number) {
      lenisRef.current?.lenis?.raf(time * 1000)
    }
    gsap.ticker.add(update)
    gsap.ticker.lagSmoothing(0)
    return () => gsap.ticker.remove(update)
  }, [])

  return (
    <ReactLenis
      root
      ref={lenisRef}
      options={{
        autoRaf: false,
        duration: 1.1,
        smoothWheel: true,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      }}
    >
      <ScrollBridge />
      {children}
    </ReactLenis>
  )
}
