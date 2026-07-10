import { nanoid } from "@reduxjs/toolkit"

import type { Channel } from "@/features/channels/channelsSlice"
import type { SharedChannel } from "@/lib/share/codec"
import { parseChannelUrl, PROVIDER_LABEL, type ParsedSource } from "@/lib/url-parser/parse"

export interface ImportPreview {
  channels: Channel[]
  skippedCount: number
}

/**
 * Парсит каждую расшаренную ссылку, отбрасывает невалидные (в skippedCount),
 * подставляет имя провайдера для пустых названий, дедуплицирует внутри набора.
 */
export function prepareImport(shared: SharedChannel[]): ImportPreview {
  const channels: Channel[] = []
  const seen = new Set<string>()
  let skippedCount = 0

  for (const item of shared) {
    const source = parseChannelUrl(item.url)
    if (!source) {
      skippedCount++
      continue
    }
    const key = dedupKey(source)
    if (seen.has(key)) continue
    seen.add(key)
    channels.push({
      id: nanoid(),
      name: item.name.trim() || PROVIDER_LABEL[source.provider],
      url: item.url,
      source,
    })
  }

  return { channels, skippedCount }
}

/**
 * Сливает incoming в existing, сохраняя порядок existing; пропускает уже
 * существующие каналы по нормализованному ключу source (не по сырому url).
 */
export function mergeChannels(existing: Channel[], incoming: Channel[]): Channel[] {
  const seen = new Set(existing.map((c) => dedupKey(c.source)))
  const merged = [...existing]
  for (const channel of incoming) {
    const key = dedupKey(channel.source)
    if (seen.has(key)) continue
    seen.add(key)
    merged.push(channel)
  }
  return merged
}

/** Нормализованный ключ: `youtu.be/X` и `watch?v=X` дают один ключ. */
function dedupKey(s: ParsedSource): string {
  switch (s.provider) {
    case "youtube":
      return `youtube:${s.videoId ?? ""}:${s.playlistId ?? ""}`
    case "rutube":
      return `rutube:${s.videoId}`
    case "vk":
      return `vk:${s.ownerId}:${s.videoId}`
    case "instagram":
      return `instagram:${s.shortcode}`
  }
}
