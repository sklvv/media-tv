import type { Channel } from "./channelsSlice"

/**
 * Стартовый набор каналов (YouTube). Используются стабильные, давно
 * существующие видео и прямые трансляции, чтобы «телевизор» показывал
 * картинку сразу после первого запуска.
 */
export const defaultChannels: Channel[] = [
  {
    id: "ch-lofi",
    name: "LOFI FM",
    url: "https://www.youtube.com/watch?v=jfKfPfyJRdk",
    source: { provider: "youtube", videoId: "jfKfPfyJRdk" },
  },
  {
    id: "ch-nature",
    name: "ПРИРОДА 4K",
    url: "https://www.youtube.com/watch?v=BHACKCNDMW8",
    source: { provider: "youtube", videoId: "BHACKCNDMW8" },
  },
  {
    id: "ch-retro",
    name: "РЕТРО ХИТ",
    url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    source: { provider: "youtube", videoId: "dQw4w9WgXcQ" },
  },
]
