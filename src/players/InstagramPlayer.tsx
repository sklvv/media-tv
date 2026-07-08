import { useImperativeHandle, type Ref } from "react"
import type { PlayerHandle, PlayerProps } from "./types"

const CAPS = { volume: false, pause: false } as const

/**
 * Instagram embed (reel/post/tv). Управление недоступно — методы no-op,
 * capabilities = { volume: false, pause: false }. Деградирует изящно:
 * при нажатии громкости показывается OSD «ГРОМКОСТЬ НЕДОСТУПНА».
 */
export function InstagramPlayer({
  source,
  onReady,
  ref,
}: PlayerProps & { ref?: Ref<PlayerHandle> }) {
  useImperativeHandle(
    ref,
    (): PlayerHandle => ({
      capabilities: CAPS,
      play: () => {},
      pause: () => {},
      setVolume: () => {},
      mute: () => {},
      unmute: () => {},
      destroy: () => {},
    }),
    []
  )

  if (source.provider !== "instagram") return null

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black">
      <iframe
        title="Instagram"
        src={`https://www.instagram.com/p/${source.shortcode}/embed/`}
        className="h-full w-full border-0"
        allow="autoplay; encrypted-media; clipboard-write"
        allowFullScreen
        onLoad={() => onReady?.()}
        scrolling="no"
      />
    </div>
  )
}
