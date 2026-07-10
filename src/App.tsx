import { useEffect, useState } from "react"
import { CircleHelp, Settings } from "lucide-react"
import { useAppDispatch, useAppSelector } from "@/app/hooks"
import { volumeUp, volumeDown, osdShown } from "@/features/tv/tvSlice"
import {
  channelUp,
  channelDown,
  jumpToChannel,
  togglePower,
} from "@/features/tv/tvThunks"
import { providerCapabilities } from "@/players/capabilities"
import { playPowerClick } from "@/lib/sounds"
import { readShareFromLocation, clearShareHash } from "@/lib/share/link"
import { prepareImport, type ImportPreview } from "@/features/channels/importChannels"
import { RetroTV } from "@/components/tv/RetroTV"
import { SettingsDialog } from "@/components/settings/SettingsDialog"
import { ImportDialog } from "@/components/settings/ImportDialog"
import { HelpDialog } from "@/components/help/HelpDialog"

function App() {
  const dispatch = useAppDispatch()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [pendingImport, setPendingImport] = useState<ImportPreview | null>(() => {
    const shared = readShareFromLocation()
    return shared ? prepareImport(shared) : null
  })
  const power = useAppSelector((s) => s.tv.power)
  const currentId = useAppSelector((s) => s.tv.currentChannelId)
  const items = useAppSelector((s) => s.channels.items)

  // Очистка #share= из URL после чтения (идемпотентно)
  useEffect(() => {
    clearShareHash()
  }, [])

  // Клавиатурное управление (когда не открыты настройки и не в поле ввода)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (settingsOpen || helpOpen || pendingImport) return
      const el = e.target as HTMLElement | null
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA")) return

      const on = power === "on"
      const current = items.find((c) => c.id === currentId)
      const volumeOk = current
        ? providerCapabilities(current.source.provider).volume
        : true

      switch (e.key) {
        case "p":
        case "P":
          playPowerClick()
          dispatch(togglePower())
          break
        case "ArrowUp":
          if (on) {
            e.preventDefault()
            dispatch(channelUp())
          }
          break
        case "ArrowDown":
          if (on) {
            e.preventDefault()
            dispatch(channelDown())
          }
          break
        case "ArrowRight":
          if (on) {
            if (volumeOk) dispatch(volumeUp())
            else dispatch(osdShown("volume-blocked"))
          }
          break
        case "ArrowLeft":
          if (on) {
            if (volumeOk) dispatch(volumeDown())
            else dispatch(osdShown("volume-blocked"))
          }
          break
        default:
          if (on && /^[1-9]$/.test(e.key)) {
            dispatch(jumpToChannel(Number(e.key)))
          }
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [dispatch, settingsOpen, helpOpen, pendingImport, power, currentId, items])

  return (
    <div className="relative flex min-h-full w-full items-center justify-center overflow-auto p-4">
      {/* Шестерёнка настроек */}
      <button
        type="button"
        aria-label="Настройки"
        onClick={() => setSettingsOpen(true)}
        className="fixed right-4 top-4 z-50 rounded-full p-2 text-zinc-500 transition-colors hover:bg-white/5 hover:text-primary"
      >
        <Settings className="size-6" />
      </button>

      {/* Справка по управлению */}
      <button
        type="button"
        aria-label="Справка"
        title="Справка"
        onClick={() => setHelpOpen(true)}
        className="fixed right-4 top-16 z-50 rounded-full p-2 text-zinc-500 transition-colors hover:bg-white/5 hover:text-primary"
      >
        <CircleHelp className="size-6" />
      </button>

      <RetroTV />

      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />

      <HelpDialog open={helpOpen} onOpenChange={setHelpOpen} />

      {pendingImport && (
        <ImportDialog
          preview={pendingImport}
          onClose={() => setPendingImport(null)}
        />
      )}
    </div>
  )
}

export default App
