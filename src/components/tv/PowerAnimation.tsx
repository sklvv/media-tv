import { useEffect, useRef, useState } from "react"
import { useAppSelector } from "@/app/hooks"
import { POWER_OFF_MS, POWER_ON_NOISE_MS } from "@/features/tv/tvThunks"

/**
 * CRT-эффекты питания: белая линия-коллапс при выключении и короткая
 * вспышка при включении. Оба поверх экрана, поверх плеера.
 */
export function PowerAnimation() {
  const power = useAppSelector((s) => s.tv.power)
  const prevPower = useRef(power)
  const [flash, setFlash] = useState(false)

  useEffect(() => {
    if (prevPower.current === "off" && power === "on") {
      setFlash(true)
      const t = setTimeout(() => setFlash(false), POWER_ON_NOISE_MS)
      prevPower.current = power
      return () => clearTimeout(t)
    }
    prevPower.current = power
  }, [power])

  if (power === "turning-off") {
    return (
      <div className="pointer-events-none absolute inset-0 z-50 bg-black">
        <div
          className="absolute inset-0 bg-white"
          style={{
            transformOrigin: "center",
            animation: `crt-collapse ${POWER_OFF_MS}ms ease-in forwards`,
            boxShadow: "0 0 30px 8px rgba(255,255,255,0.8)",
          }}
        />
      </div>
    )
  }

  if (flash) {
    return (
      <div
        className="pointer-events-none absolute inset-0 z-50 bg-white"
        style={{ animation: `crt-flash ${POWER_ON_NOISE_MS}ms ease-out forwards` }}
      />
    )
  }

  return null
}
