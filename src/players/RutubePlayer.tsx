import { useEffect, useImperativeHandle, useRef, type Ref } from "react"
import type { PlayerHandle, PlayerProps } from "./types"

const CAPS = { volume: true, pause: true } as const
const ORIGIN = "https://rutube.ru"

interface RutubeCommand {
  type: string
  data: Record<string, unknown>
}

/**
 * Rutube embed. Команды — JSON-строки через postMessage (поле `type`,
 * громкость 0..1). Ждём событие player:ready; до него — очередь команд.
 */
export function RutubePlayer({
  source,
  initialVolume,
  onReady,
  onError,
  ref,
}: PlayerProps & { ref?: Ref<PlayerHandle> }) {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const readyRef = useRef(false)
  const queueRef = useRef<RutubeCommand[]>([])

  const send = (cmd: RutubeCommand) => {
    const win = iframeRef.current?.contentWindow
    if (!readyRef.current || !win) {
      queueRef.current.push(cmd)
      return
    }
    win.postMessage(JSON.stringify(cmd), ORIGIN)
  }

  useImperativeHandle(
    ref,
    (): PlayerHandle => ({
      capabilities: CAPS,
      play: () => send({ type: "player:play", data: {} }),
      pause: () => send({ type: "player:pause", data: {} }),
      setVolume: (v) => {
        send({ type: "player:setVolume", data: { volume: v / 100 } })
        send({ type: v === 0 ? "player:mute" : "player:unMute", data: {} })
      },
      mute: () => send({ type: "player:mute", data: {} }),
      unmute: () => send({ type: "player:unMute", data: {} }),
      destroy: () => {
        readyRef.current = false
        queueRef.current = []
      },
    }),
    []
  )

  useEffect(() => {
    if (source.provider !== "rutube") return

    const onMessage = (e: MessageEvent) => {
      if (e.origin !== ORIGIN) return
      let msg: { type?: string; data?: unknown }
      try {
        msg = typeof e.data === "string" ? JSON.parse(e.data) : e.data
      } catch {
        return
      }
      if (msg?.type === "player:ready") {
        readyRef.current = true
        // начальная громкость + слив очереди
        const win = iframeRef.current?.contentWindow
        const flush = [
          { type: "player:setVolume", data: { volume: initialVolume / 100 } },
          ...(initialVolume === 0
            ? [{ type: "player:mute", data: {} }]
            : []),
          ...queueRef.current,
        ]
        queueRef.current = []
        flush.forEach((c) => win?.postMessage(JSON.stringify(c), ORIGIN))
        onReady?.()
      } else if (msg?.type === "player:error") {
        onError?.()
      }
    }

    window.addEventListener("message", onMessage)
    return () => window.removeEventListener("message", onMessage)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (source.provider !== "rutube") return null

  return (
    <iframe
      ref={iframeRef}
      title="Rutube"
      src={`${ORIGIN}/play/embed/${source.videoId}/?autoplay=1`}
      className="absolute inset-0 h-full w-full border-0"
      allow="autoplay; clipboard-write; encrypted-media"
      allowFullScreen
    />
  )
}
