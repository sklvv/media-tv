import type { Provider } from "@/lib/url-parser/parse"
import type { PlayerCapabilities } from "./types"

/** Статические возможности провайдера (для capability-aware OSD громкости). */
export function providerCapabilities(provider: Provider): PlayerCapabilities {
  switch (provider) {
    case "instagram":
      return { volume: false, pause: false }
    default:
      return { volume: true, pause: true }
  }
}
