import { useEffect, useRef } from "react"
import type { Channel } from "@/features/channels/channelsSlice"
import type { PlayerHandle } from "./types"
import { YouTubePlayer } from "./YouTubePlayer"
import { RutubePlayer } from "./RutubePlayer"
import { VKPlayer } from "./VKPlayer"
import { InstagramPlayer } from "./InstagramPlayer"

interface PlayerHostProps {
  channel: Channel
  /** 0..100 */
  volume: number
  /** Внешний ref на активный плеер (для управления с экрана: play/pause по клику). */
  playerRef?: React.RefObject<PlayerHandle | null>
  onReady?: () => void
  onError?: () => void
}

/**
 * Единственный мост Redux → императивный API плеера. Выбирает адаптер по
 * провайдеру, ремоунтит его по key (смена канала), транслирует громкость
 * в вызовы ref.current.setVolume.
 */
export function PlayerHost({ channel, volume, playerRef, onReady, onError }: PlayerHostProps) {
  const internalRef = useRef<PlayerHandle>(null)
  const ref = playerRef ?? internalRef

  // Трансляция громкости в активный плеер
  useEffect(() => {
    ref.current?.setVolume(volume)
  }, [volume])

  const { source } = channel

  let adapter: React.ReactNode = null
  switch (source.provider) {
    case "youtube":
      adapter = (
        <YouTubePlayer
          key={channel.id}
          ref={ref}
          source={source}
          initialVolume={volume}
          onReady={onReady}
          onError={onError}
        />
      )
      break
    case "rutube":
      adapter = (
        <RutubePlayer
          key={channel.id}
          ref={ref}
          source={source}
          initialVolume={volume}
          onReady={onReady}
          onError={onError}
        />
      )
      break
    case "vk":
      adapter = (
        <VKPlayer
          key={channel.id}
          ref={ref}
          source={source}
          initialVolume={volume}
          onReady={onReady}
          onError={onError}
        />
      )
      break
    case "instagram":
      adapter = (
        <InstagramPlayer
          key={channel.id}
          ref={ref}
          source={source}
          initialVolume={volume}
          onReady={onReady}
          onError={onError}
        />
      )
      break
    default:
      // Провайдер ещё не подключён — покажется «НЕТ СИГНАЛА»
      adapter = null
  }

  return <div className="absolute inset-0">{adapter}</div>
}
