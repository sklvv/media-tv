import { useEffect, useRef } from "react"

interface NoiseCanvasProps {
  /** Рисовать помехи только когда true (rAF останавливается при false). */
  active: boolean
  className?: string
}

const W = 160
const H = 120

/**
 * VHS-помехи: маленький canvas 160×120 с image-rendering: pixelated,
 * заполняется случайными серыми пикселями через Uint32Array + rAF.
 * rAF работает только пока active — не жжёт CPU в простое.
 */
export function NoiseCanvas({ active, className }: NoiseCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!active) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const image = ctx.createImageData(W, H)
    const buf = new Uint32Array(image.data.buffer)
    let raf = 0

    const draw = () => {
      for (let i = 0; i < buf.length; i++) {
        // случайная яркость серого; альфа = 255
        const v = (Math.random() * 255) | 0
        buf[i] = (255 << 24) | (v << 16) | (v << 8) | v
      }
      ctx.putImageData(image, 0, 0)
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)

    return () => cancelAnimationFrame(raf)
  }, [active])

  if (!active) return null

  return (
    <canvas
      ref={canvasRef}
      width={W}
      height={H}
      className={className}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        imageRendering: "pixelated",
        opacity: 0.55,
        mixBlendMode: "screen",
      }}
    />
  )
}
