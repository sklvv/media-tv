import { useEffect } from "react"
import { useAppDispatch, useAppSelector } from "@/app/hooks"
import { osdHidden } from "@/features/tv/tvSlice"

const HIDE_MS = 1500

/** «ГРОМК.» + 10 блоков ▮, автоскрытие 1.5с. Мигает при недоступной громкости. */
export function VolumeOsd() {
  const dispatch = useAppDispatch()
  const osd = useAppSelector((s) => s.tv.osd)
  const volume = useAppSelector((s) => s.tv.volume)

  const visible = osd === "volume" || osd === "volume-blocked"
  const blocked = osd === "volume-blocked"

  useEffect(() => {
    if (!visible) return
    const t = setTimeout(() => dispatch(osdHidden()), HIDE_MS)
    return () => clearTimeout(t)
  }, [visible, volume, osd, dispatch])

  if (!visible) return null

  if (blocked) {
    return (
      <div className="pointer-events-none absolute bottom-6 left-1/2 z-40 -translate-x-1/2">
        <span
          className="phosphor uppercase tracking-widest"
          style={{ fontSize: "1.1rem", animation: "blink 0.5s steps(1) infinite" }}
        >
          Громкость недоступна
        </span>
        <style>{`@keyframes blink{50%{opacity:0}}`}</style>
      </div>
    )
  }

  const filled = Math.round(volume / 10)

  return (
    <div className="pointer-events-none absolute bottom-6 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3">
      <span className="phosphor uppercase tracking-widest" style={{ fontSize: "1rem" }}>
        Громк.
      </span>
      <div className="flex gap-[3px]">
        {Array.from({ length: 10 }, (_, i) => (
          <span
            key={i}
            className="phosphor"
            style={{
              fontSize: "1.4rem",
              lineHeight: 1,
              opacity: i < filled ? 1 : 0.18,
            }}
          >
            ▮
          </span>
        ))}
      </div>
    </div>
  )
}
