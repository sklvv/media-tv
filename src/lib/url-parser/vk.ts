import type { ParsedSource } from "./types"

const VIDEO_RE = /video(-?\d+)_(\d+)/

function isVkHost(host: string): boolean {
  return (
    host === "vk.com" ||
    host === "www.vk.com" ||
    host === "m.vk.com" ||
    host === "vkvideo.ru" ||
    host === "www.vkvideo.ru"
  )
}

export function parseVk(url: URL): ParsedSource | null {
  if (!isVkHost(url.hostname)) return null

  // video_ext.php?oid=..&id=..
  if (url.pathname.includes("video_ext.php")) {
    const oid = url.searchParams.get("oid")
    const id = url.searchParams.get("id")
    if (oid && id) return { provider: "vk", ownerId: oid, videoId: id }
  }

  // /video-123_456 in path, or ?z=video-123_456
  const z = url.searchParams.get("z") ?? ""
  const haystack = url.pathname + " " + z
  const m = haystack.match(VIDEO_RE)
  if (m) return { provider: "vk", ownerId: m[1], videoId: m[2] }

  return null
}
