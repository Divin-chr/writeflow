"use client"

/**
 * Scene — WebGL depth layer: one fixed full-viewport canvas behind the DOM.
 * A metallic knot that idles, reacts to scroll, and parallaxes to the pointer.
 * Loaded with ssr:false and only when the device isn't in reduced-motion.
 */

import { Canvas, useFrame } from "@react-three/fiber"
import { Float, Environment } from "@react-three/drei"
import { useRef } from "react"
import * as THREE from "three"
import { scroll } from "./scroll-store"

const ACCENT = "#2de2d6" // keep in sync with --accent

function Knot() {
  const ref = useRef<THREE.Mesh>(null!)

  useFrame((state, dt) => {
    const m = ref.current
    if (!m) return
    m.rotation.y += dt * 0.12
    m.rotation.x = scroll.progress * Math.PI * 0.9
    m.position.y = -scroll.progress * 1.2
    // scale gently with scroll for a "descent" feel
    const s = 1 - scroll.progress * 0.25
    m.scale.setScalar(s)
    // pointer parallax
    m.rotation.z = THREE.MathUtils.lerp(m.rotation.z, state.pointer.x * 0.2, 0.05)
  })

  return (
    <Float speed={1.1} rotationIntensity={0.35} floatIntensity={0.7}>
      <mesh ref={ref}>
        <torusKnotGeometry args={[0.95, 0.26, 240, 32]} />
        <meshStandardMaterial color="#0f1114" metalness={0.92} roughness={0.18} emissive={ACCENT} emissiveIntensity={0.14} />
      </mesh>
    </Float>
  )
}

export default function Scene() {
  return (
    <Canvas
      className="webgl-canvas"
      dpr={[1, 2]}
      gl={{ alpha: true, antialias: true }}
      camera={{ position: [0, 0, 4], fov: 40 }}
      style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none" }}
    >
      <ambientLight intensity={0.35} />
      <directionalLight position={[4, 6, 3]} intensity={2.2} />
      <directionalLight position={[-6, -2, -4]} intensity={1.3} color={ACCENT} />
      <Knot />
      <Environment preset="city" />
    </Canvas>
  )
}
