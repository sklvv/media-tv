import type { ParsedSource } from "./types"

const SHORTCODE = /^[\w-]+$/

function isInstagramHost(host: string): boolean {
  return (
    host === "instagram.com" ||
    host === "www.instagram.com" ||
    host === "m.instagram.com"
  )
}

export function parseInstagram(url: URL): ParsedSource | null {
  if (!isInstagramHost(url.hostname)) return null

  const segments = url.pathname.split("/").filter(Boolean)

  // /reel/{code}, /p/{code}, /tv/{code}
  // also /{user}/reel/{code}
  const idx = segments.findIndex((s) => ["reel", "p", "tv", "reels"].includes(s))
  if (idx !== -1 && segments[idx + 1]) {
    const code = segments[idx + 1]
    if (SHORTCODE.test(code)) return { provider: "instagram", shortcode: code }
  }

  return null
}
