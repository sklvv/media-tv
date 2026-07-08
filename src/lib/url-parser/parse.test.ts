import { describe, it, expect } from "vitest"
import { parseChannelUrl } from "./parse"
import type { ParsedSource } from "./types"

const cases: Array<[string, ParsedSource | null]> = [
  // YouTube
  [
    "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    { provider: "youtube", videoId: "dQw4w9WgXcQ", playlistId: undefined },
  ],
  [
    "youtu.be/dQw4w9WgXcQ",
    { provider: "youtube", videoId: "dQw4w9WgXcQ", playlistId: undefined },
  ],
  [
    "https://www.youtube.com/shorts/abc123DEF_-",
    { provider: "youtube", videoId: "abc123DEF_-", playlistId: undefined },
  ],
  [
    "https://www.youtube.com/live/jNQXAC9IVRw",
    { provider: "youtube", videoId: "jNQXAC9IVRw", playlistId: undefined },
  ],
  [
    "https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=PLFgquLnL59alCl_2TQvOiD5Vgm1hCaGSI",
    {
      provider: "youtube",
      videoId: "dQw4w9WgXcQ",
      playlistId: "PLFgquLnL59alCl_2TQvOiD5Vgm1hCaGSI",
    },
  ],
  [
    "https://www.youtube.com/playlist?list=PLFgquLnL59alCl_2TQvOiD5Vgm1hCaGSI",
    { provider: "youtube", playlistId: "PLFgquLnL59alCl_2TQvOiD5Vgm1hCaGSI" },
  ],
  // Rutube
  [
    "https://rutube.ru/video/c9a4b8e2f1d3a5b6c7e8f9a0b1c2d3e4/",
    { provider: "rutube", videoId: "c9a4b8e2f1d3a5b6c7e8f9a0b1c2d3e4" },
  ],
  [
    "https://rutube.ru/play/embed/c9a4b8e2f1d3a5b6c7e8f9a0b1c2d3e4",
    { provider: "rutube", videoId: "c9a4b8e2f1d3a5b6c7e8f9a0b1c2d3e4" },
  ],
  // VK
  [
    "https://vk.com/video-123456_789012",
    { provider: "vk", ownerId: "-123456", videoId: "789012" },
  ],
  [
    "https://vkvideo.ru/video-123456_789012",
    { provider: "vk", ownerId: "-123456", videoId: "789012" },
  ],
  [
    "https://vk.com/video_ext.php?oid=-123456&id=789012",
    { provider: "vk", ownerId: "-123456", videoId: "789012" },
  ],
  [
    "https://vk.com/feed?z=video-1_2%2Fclub",
    { provider: "vk", ownerId: "-1", videoId: "2" },
  ],
  // Instagram
  [
    "https://www.instagram.com/reel/CabcDEF123/",
    { provider: "instagram", shortcode: "CabcDEF123" },
  ],
  [
    "https://www.instagram.com/p/CabcDEF123/",
    { provider: "instagram", shortcode: "CabcDEF123" },
  ],
  // Мусор
  ["https://example.com/watch?v=123", null],
  ["не ссылка вовсе", null],
  ["", null],
]

describe("parseChannelUrl", () => {
  it.each(cases)("%s", (input, expected) => {
    expect(parseChannelUrl(input)).toEqual(expected)
  })
})
