import type { ParsedSource } from "./types"
import { parseYouTube } from "./youtube"
import { parseRutube } from "./rutube"
import { parseVk } from "./vk"
import { parseInstagram } from "./instagram"

export type { ParsedSource, Provider } from "./types"
export { PROVIDER_LABEL } from "./types"

function normalize(raw: string): URL | null {
  const trimmed = raw.trim()
  if (!trimmed) return null
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
  try {
    return new URL(withProtocol)
  } catch {
    return null
  }
}

/**
 * Разбирает сырую ссылку в ParsedSource. Возвращает null, если провайдер
 * не распознан или ссылка не содержит валидного идентификатора видео.
 */
export function parseChannelUrl(raw: string): ParsedSource | null {
  const url = normalize(raw)
  if (!url) return null

  const host = url.hostname.toLowerCase()
  url.hostname = host

  if (host.includes("youtu")) return parseYouTube(url)
  if (host.includes("rutube")) return parseRutube(url)
  if (host.includes("vk.com") || host.includes("vkvideo")) return parseVk(url)
  if (host.includes("instagram")) return parseInstagram(url)

  return null
}
