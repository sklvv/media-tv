import { describe, it, expect } from "vitest"
import { encodeShare, decodeShare, type SharedChannel } from "./codec"

const roundtripCases: SharedChannel[][] = [
  [{ name: "Music", url: "https://youtu.be/abc" }],
  [
    { name: "Первый канал", url: "https://youtube.com/watch?v=xyz" },
    { name: "Новости 📺", url: "https://vk.com/video-1_2" },
  ],
  [{ name: "", url: "https://rutube.ru/video/deadbeef" }],
]

describe("encodeShare / decodeShare", () => {
  it.each(roundtripCases)("roundtrip %#", (...channels) => {
    const encoded = encodeShare(channels)
    expect(decodeShare(encoded)).toEqual(channels)
  })

  it("produces URL-safe output (no + / = # ? %)", () => {
    const encoded = encodeShare([
      { name: "Кириллица и эмодзи 🎬🔥", url: "https://youtube.com/watch?v=abc&foo=bar/baz" },
    ])
    expect(encoded).not.toMatch(/[+/=#?%]/)
  })

  it("preserves cyrillic and emoji exactly", () => {
    const channels = [{ name: "Тест 🇷🇺 канал", url: "https://vk.com/video-1_2" }]
    expect(decodeShare(encodeShare(channels))).toEqual(channels)
  })

  const garbage: string[] = [
    "not-base64-!!!",
    encodeStr(JSON.stringify({ v: 2, c: [] })),
    encodeStr(JSON.stringify({ v: 1, c: "nope" })),
    encodeStr(JSON.stringify({ v: 1 })),
    encodeStr(JSON.stringify({ v: 1, c: [{ n: "a" }] })),
    encodeStr(JSON.stringify({ v: 1, c: [{ n: 1, u: "x" }] })),
    encodeStr(JSON.stringify({ v: 1, c: [{ n: "a", u: "" }] })),
    encodeStr("just a string"),
  ]

  it.each(garbage)("decodes garbage to null: %#", (payload) => {
    expect(decodeShare(payload)).toBeNull()
  })
})

/** base64url helper mirroring encodeShare's encoding, for building test payloads. */
function encodeStr(json: string): string {
  const bytes = new TextEncoder().encode(json)
  let binary = ""
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}
