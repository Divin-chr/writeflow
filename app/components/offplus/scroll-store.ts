/**
 * Plain module singleton for sharing scroll state with the WebGL layer.
 * R3F's <Canvas> is a separate reconciler root, so React Context does not reach
 * inside it — a module singleton crosses that boundary. Written by SmoothScroll,
 * read inside useFrame.
 */
export const scroll = {
  /** 0..1 overall page scroll progress (from Lenis) */
  progress: 0,
  /** current scroll velocity (from Lenis) */
  velocity: 0,
}
