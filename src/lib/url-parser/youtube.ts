import type { ParsedSource } from "./types"

const VIDEO_ID = /^[\w-]{11}$/
const PLAYLIST_ID = /^[\w-]{12,}$/

function isYouTubeHost(host: string): boolean {
  return (
    host === "youtu.be" ||
    host === "youtube.com" ||
    host === "www.youtube.com" ||
    host === "m.youtube.com" ||
    host === "music.youtube.com" ||
    host === "youtube-nocookie.com" ||
    host === "www.youtube-nocookie.com"
  )
}

export function parseYouTube(url: URL): ParsedSource | null {
  if (!isYouTubeHost(url.hostname)) return null

  const list = url.searchParams.get("list")
  const playlistId = list && PLAYLIST_ID.test(list) ? list : undefined

  // youtu.be/{id}
  if (url.hostname === "youtu.be") {
    const id = url.pathname.slice(1).split("/")[0]
    if (VIDEO_ID.test(id)) return { provider: "youtube", videoId: id, playlistId }
  }

  const segments = url.pathname.split("/").filter(Boolean)

  // /watch?v={id}
  if (segments[0] === "watch") {
    const v = url.searchParams.get("v")
    if (v && VIDEO_ID.test(v)) return { provider: "youtube", videoId: v, playlistId }
    if (playlistId) return { provider: "youtube", playlistId }
  }

  // /shorts/{id}, /live/{id}, /embed/{id}, /v/{id}
  if (["shorts", "live", "embed", "v"].includes(segments[0]) && segments[1]) {
    const id = segments[1]
    if (id === "videoseries" && playlistId) return { provider: "youtube", playlistId }
    if (VIDEO_ID.test(id)) return { provider: "youtube", videoId: id, playlistId }
  }

  // /playlist?list={id}
  if (segments[0] === "playlist" && playlistId) {
    return { provider: "youtube", playlistId }
  }

  // bare ?list= on any youtube path
  if (playlistId) return { provider: "youtube", playlistId }

  return null
}
