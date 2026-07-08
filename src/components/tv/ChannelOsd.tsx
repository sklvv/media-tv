import { useEffect } from "react"
import { useAppDispatch, useAppSelector } from "@/app/hooks"
import { osdHidden } from "@/features/tv/tvSlice"

const HIDE_MS = 2000

/** Зелёные цифры номера канала (DSEG7 + фосфорное свечение), автоскрытие 2с. */
export function ChannelOsd() {
  const dispatch = useAppDispatch()
  const osd = useAppSelector((s) => s.tv.osd)
  const currentId = useAppSelector((s) => s.tv.currentChannelId)
  const items = useAppSelector((s) => s.channels.items)

  const visible = osd === "channel"

  useEffect(() => {
    if (!visible) return
    const t = setTimeout(() => dispatch(osdHidden()), HIDE_MS)
    return () => clearTimeout(t)
  }, [visible, currentId, dispatch])

  if (!visible) return null

  const idx = items.findIndex((c) => c.id === currentId)
  if (idx === -1) return null
  const number = String(idx + 1).padStart(2, "0")
  const name = items[idx]?.name ?? ""

  return (
    <div className="pointer-events-none absolute top-4 right-5 z-40 flex flex-col items-end gap-1">
      <span
        className="phosphor leading-none"
        style={{ fontFamily: "var(--font-seg)", fontSize: "3.2rem" }}
      >
        {number}
      </span>
      <span
        className="phosphor uppercase tracking-widest"
        style={{ fontSize: "0.95rem" }}
      >
        {name}
      </span>
    </div>
  )
}
