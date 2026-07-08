import type { ParsedSource } from "@/lib/url-parser/parse"

/** Императивный интерфейс, который отдаёт каждый адаптер плеера. */
export interface TVPlayer {
  play(): void
  pause(): void
  /** v: 0..100 */
  setVolume(v: number): void
  mute(): void
  unmute(): void
  destroy(): void
}

export interface PlayerCapabilities {
  volume: boolean
  pause: boolean
}

export type PlayerHandle = TVPlayer & {
  readonly capabilities: PlayerCapabilities
}

export interface PlayerProps {
  source: ParsedSource
  /** 0..100 — начальная громкость на момент маунта */
  initialVolume: number
  onReady?: () => void
  onError?: () => void
}
