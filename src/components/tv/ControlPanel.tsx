import { useAppDispatch, useAppSelector } from "@/app/hooks"
import { volumeUp, volumeDown, osdShown } from "@/features/tv/tvSlice"
import {
  channelUp,
  channelDown,
  togglePower,
} from "@/features/tv/tvThunks"
import { providerCapabilities } from "@/players/capabilities"
import { playPowerClick } from "@/lib/sounds"
import { TVButton } from "./TVButton"

export function ControlPanel() {
  const dispatch = useAppDispatch()
  const power = useAppSelector((s) => s.tv.power)
  const switching = useAppSelector((s) => s.tv.switching)
  const currentId = useAppSelector((s) => s.tv.currentChannelId)
  const items = useAppSelector((s) => s.channels.items)

  const on = power === "on"
  const current = items.find((c) => c.id === currentId)
  const volumeSupported = current
    ? providerCapabilities(current.source.provider).volume
    : true

  const handleVolume = (dir: "up" | "down") => {
    if (!on) return
    if (!volumeSupported) {
      dispatch(osdShown("volume-blocked"))
      return
    }
    dispatch(dir === "up" ? volumeUp() : volumeDown())
  }

  const ledColor = !on
    ? "#3a0d0d"
    : switching
      ? "#ffd24a"
      : "var(--tv-led-on)"

  return (
    <div className="flex items-center gap-5">
      {/* LED питания */}
      <div className="flex flex-col items-center gap-1">
        <span
          className="h-3 w-3 rounded-full"
          style={{
            background: ledColor,
            boxShadow: on ? `0 0 8px 2px ${ledColor}` : "none",
            animation: switching ? "blink 0.28s steps(1) infinite" : undefined,
          }}
        />
        <span className="tv-label text-[0.5rem] uppercase tracking-widest">
          Power
        </span>
      </div>

      {/* Кнопки управления */}
      <div className="flex items-center gap-3">
        <TVButton
          label="⏻"
          ariaLabel="Питание"
          variant="power"
          onClick={() => {
            playPowerClick()
            dispatch(togglePower())
          }}
        />
        <TVButton
          label="CH−"
          ariaLabel="Канал вниз"
          onClick={() => on && dispatch(channelDown())}
        />
        <TVButton
          label="CH+"
          ariaLabel="Канал вверх"
          onClick={() => on && dispatch(channelUp())}
        />
        <TVButton
          label="VOL−"
          ariaLabel="Тише"
          onClick={() => handleVolume("down")}
        />
        <TVButton
          label="VOL+"
          ariaLabel="Громче"
          onClick={() => handleVolume("up")}
        />
      </div>

      {/* Решётка динамика */}
      <div className="tv-speaker ml-2 h-10 w-24" aria-hidden />
    </div>
  )
}
