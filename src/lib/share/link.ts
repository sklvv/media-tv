import { encodeShare, decodeShare, type SharedChannel } from "./codec"

const HASH_PREFIX = "#share="

export function buildShareLink(channels: SharedChannel[]): string {
  return `${location.origin}${location.pathname}${HASH_PREFIX}${encodeShare(channels)}`
}

export function readShareFromLocation(): SharedChannel[] | null {
  const hash = location.hash
  if (!hash.startsWith(HASH_PREFIX)) return null
  const payload = hash.slice(HASH_PREFIX.length)
  return payload ? decodeShare(payload) : null
}

/** Убирает #share= из URL. No-op, если его там нет. Идемпотентна. */
export function clearShareHash(): void {
  if (!location.hash.startsWith(HASH_PREFIX)) return
  history.replaceState(null, "", location.pathname + location.search)
}
