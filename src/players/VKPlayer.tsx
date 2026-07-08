import { useEffect, useImperativeHandle, useRef, type Ref } from "react"
import type { PlayerHandle, PlayerProps } from "./types"

const CAPS = { volume: true, pause: true } as const
const ORIGIN = "https://vkvideo.ru"

type VKCommand = Record<string, unknown> & { method: string }

/**
 * VK Видео embed (video_ext.php с js_api=1). Команды — plain-объекты через
 * postMessage (поле `method`, snake_case, громкость 0..1). Отправляем
 * {method:"init"} и ждём событие `inited` (поле `event`); до него — очередь.
 *
 * Примечание: параметр hash из пользовательской ссылки недоступен, поэтому
 * управление работает для публичных видео; приватные покажут ошибку VK
 * за скан-линиями (деградирует изящно).
 */
export function VKPlayer({
  source,
  initialVolume,
  onReady,
  onError,
  ref,
}: PlayerProps & { ref?: Ref<PlayerHandle> }) {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const readyRef = useRef(false)
  const queueRef = useRef<VKCommand[]>([])

  const send = (cmd: VKCommand) => {
    const win = iframeRef.current?.contentWindow
    if (!readyRef.current || !win) {
      queueRef.current.push(cmd)
      return
    }
    win.postMessage(cmd, ORIGIN)
  }

  useImperativeHandle(
    ref,
    (): PlayerHandle => ({
      capabilities: CAPS,
      play: () => send({ method: "play" }),
      pause: () => send({ method: "pause" }),
      setVolume: (v) => {
        send({ method: "set_volume", volume: v / 100 })
        send({ method: v === 0 ? "mute" : "unmute" })
      },
      mute: () => send({ method: "mute" }),
      unmute: () => send({ method: "unmute" }),
      destroy: () => {
        readyRef.current = false
        queueRef.current = []
      },
    }),
    []
  )

  useEffect(() => {
    if (source.provider !== "vk") return

    const onMessage = (e: MessageEvent) => {
      if (e.origin !== ORIGIN) return
      const msg = e.data as { event?: string } | undefined
      if (!msg || typeof msg !== "object") return

      if (msg.event === "inited") {
        readyRef.current = true
        const win = iframeRef.current?.contentWindow
        const flush: VKCommand[] = [
          { method: "set_volume", volume: initialVolume / 100 },
          ...(initialVolume === 0 ? [{ method: "mute" }] : []),
          ...queueRef.current,
        ]
        queueRef.current = []
        flush.forEach((c) => win?.postMessage(c, ORIGIN))
        onReady?.()
      } else if (msg.event === "error") {
        onError?.()
      }
    }

    window.addEventListener("message", onMessage)
    return () => window.removeEventListener("message", onMessage)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (source.provider !== "vk") return null

  const src = `${ORIGIN}/video_ext.php?oid=${encodeURIComponent(
    source.ownerId
  )}&id=${encodeURIComponent(source.videoId)}&js_api=1&autoplay=1&hd=2`

  return (
    <iframe
      ref={iframeRef}
      title="VK Видео"
      src={src}
      className="absolute inset-0 h-full w-full border-0"
      allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
      allowFullScreen
      onLoad={() => {
        // Инициируем js_api рукопожатие
        iframeRef.current?.contentWindow?.postMessage({ method: "init" }, ORIGIN)
      }}
    />
  )
}
