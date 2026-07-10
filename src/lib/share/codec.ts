export interface SharedChannel {
  name: string
  url: string
}

interface SharePayloadV1 {
  v: 1
  c: Array<{ n: string; u: string }>
}

/** base64url(UTF-8 JSON) без сжатия, алфавит URL-safe без padding. */
export function encodeShare(channels: SharedChannel[]): string {
  const payload: SharePayloadV1 = {
    v: 1,
    c: channels.map((ch) => ({ n: ch.name, u: ch.url })),
  }
  const json = JSON.stringify(payload)
  const bytes = new TextEncoder().encode(json)
  let binary = ""
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

/** null = битый payload / чужая версия. Защитно валидирует каждую запись. */
export function decodeShare(payload: string): SharedChannel[] | null {
  try {
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/")
    const binary = atob(base64)
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
    const json = new TextDecoder().decode(bytes)
    const parsed: unknown = JSON.parse(json)

    if (!isRecord(parsed) || parsed.v !== 1 || !Array.isArray(parsed.c)) return null

    const channels: SharedChannel[] = []
    for (const entry of parsed.c) {
      if (!isRecord(entry)) return null
      const { n, u } = entry
      if (typeof n !== "string" || typeof u !== "string" || u.trim() === "") return null
      channels.push({ name: n, url: u })
    }
    return channels
  } catch {
    return null
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}
