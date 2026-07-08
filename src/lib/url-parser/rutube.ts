import type { ParsedSource } from "./types"

const RUTUBE_ID = /^[0-9a-f]{32}$/

function isRutubeHost(host: string): boolean {
  return host === "rutube.ru" || host === "www.rutube.ru"
}

export function parseRutube(url: URL): ParsedSource | null {
  if (!isRutubeHost(url.hostname)) return null

  const segments = url.pathname.split("/").filter(Boolean)

  // /play/embed/{id}
  if (segments[0] === "play" && segments[1] === "embed" && segments[2]) {
    if (RUTUBE_ID.test(segments[2])) {
      return { provider: "rutube", videoId: segments[2] }
    }
  }

  // /video/{id}, /shorts/{id}, /live/{id}
  if (["video", "shorts", "live"].includes(segments[0]) && segments[1]) {
    if (RUTUBE_ID.test(segments[1])) {
      return { provider: "rutube", videoId: segments[1] }
    }
  }

  return null
}
