import { useEffect, useImperativeHandle, useRef, type Ref } from "react"
import type { PlayerHandle, PlayerProps } from "./types"
import { loadYouTubeApi } from "./youtubeApiLoader"

const CAPS = { volume: true, pause: true } as const

export function YouTubePlayer({
  source,
  initialVolume,
  onReady,
  onError,
  ref,
}: PlayerProps & { ref?: Ref<PlayerHandle> }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const playerRef = useRef<YT.Player | null>(null)
  const readyRef = useRef(false)

  useImperativeHandle(
    ref,
    (): PlayerHandle => ({
      capabilities: CAPS,
      play: () => playerRef.current?.playVideo?.(),
      pause: () => playerRef.current?.pauseVideo?.(),
      setVolume: (v) => {
        const p = playerRef.current
        if (!p) return
        p.setVolume?.(v)
        if (v === 0) p.mute?.()
        else p.unMute?.()
      },
      mute: () => playerRef.current?.mute?.(),
      unmute: () => playerRef.current?.unMute?.(),
      destroy: () => playerRef.current?.destroy?.(),
    }),
    []
  )

  useEffect(() => {
    if (source.provider !== "youtube") return
    let cancelled = false

    loadYouTubeApi().then((YTns) => {
      if (cancelled || !hostRef.current) return

      const playerVars: YT.PlayerVars = {
        autoplay: 1,
        controls: 0,
        disablekb: 1,
        rel: 0,
        modestbranding: 1,
        playsinline: 1,
      }
      if (source.playlistId) {
        playerVars.listType = "playlist"
        playerVars.list = source.playlistId
      }

      playerRef.current = new YTns.Player(hostRef.current, {
        videoId: source.videoId,
        playerVars,
        events: {
          onReady: (e) => {
            readyRef.current = true
            e.target.setVolume(initialVolume)
            if (initialVolume === 0) e.target.mute()
            e.target.playVideo()
            onReady?.()
          },
          onError: () => onError?.(),
        },
      })
    })

    return () => {
      cancelled = true
      playerRef.current?.destroy?.()
      playerRef.current = null
      readyRef.current = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="absolute inset-0 h-full w-full">
      <div ref={hostRef} className="h-full w-full" />
    </div>
  )
}
