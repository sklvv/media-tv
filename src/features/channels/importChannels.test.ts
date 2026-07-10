import { describe, it, expect } from "vitest"

import { prepareImport, mergeChannels } from "./importChannels"
import type { Channel } from "./channelsSlice"

describe("prepareImport", () => {
  it("parses valid links and keeps name", () => {
    const { channels, skippedCount } = prepareImport([
      { name: "Rick", url: "https://youtu.be/dQw4w9WgXcQ" },
    ])
    expect(skippedCount).toBe(0)
    expect(channels).toHaveLength(1)
    expect(channels[0].name).toBe("Rick")
    expect(channels[0].source).toEqual({
      provider: "youtube",
      videoId: "dQw4w9WgXcQ",
      playlistId: undefined,
    })
    expect(channels[0].id).toBeTruthy()
  })

  it("counts unrecognized links as skipped", () => {
    const { channels, skippedCount } = prepareImport([
      { name: "ok", url: "https://youtu.be/dQw4w9WgXcQ" },
      { name: "bad", url: "https://example.com/watch?v=123" },
    ])
    expect(channels).toHaveLength(1)
    expect(skippedCount).toBe(1)
  })

  it("falls back to provider label for empty name", () => {
    const { channels } = prepareImport([
      { name: "  ", url: "https://vk.com/video-123456_789012" },
    ])
    expect(channels[0].name).toBe("VK Видео")
  })

  it("dedupes within incoming by normalized source", () => {
    const { channels } = prepareImport([
      { name: "short", url: "https://youtu.be/dQw4w9WgXcQ" },
      { name: "long", url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" },
    ])
    expect(channels).toHaveLength(1)
    expect(channels[0].name).toBe("short")
  })
})

describe("mergeChannels", () => {
  const existing: Channel[] = [
    {
      id: "a",
      name: "A",
      url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      source: { provider: "youtube", videoId: "dQw4w9WgXcQ", playlistId: undefined },
    },
  ]

  it("skips incoming that duplicate existing (youtu.be vs watch?v=)", () => {
    const incoming = prepareImport([
      { name: "dup", url: "https://youtu.be/dQw4w9WgXcQ" },
      { name: "new", url: "https://vk.com/video-123456_789012" },
    ]).channels
    const merged = mergeChannels(existing, incoming)
    expect(merged).toHaveLength(2)
    expect(merged[0].id).toBe("a")
    expect(merged[1].name).toBe("new")
  })

  it("preserves existing order", () => {
    const incoming = prepareImport([
      { name: "new", url: "https://rutube.ru/video/c9a4b8e2f1d3a5b6c7e8f9a0b1c2d3e4/" },
    ]).channels
    const merged = mergeChannels(existing, incoming)
    expect(merged.map((c) => c.name)).toEqual(["A", "new"])
  })
})
