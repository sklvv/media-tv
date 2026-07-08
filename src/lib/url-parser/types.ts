export type Provider = "youtube" | "rutube" | "vk" | "instagram"

export type ParsedSource =
  | { provider: "youtube"; videoId?: string; playlistId?: string }
  | { provider: "rutube"; videoId: string }
  | { provider: "vk"; ownerId: string; videoId: string }
  | { provider: "instagram"; shortcode: string }

export const PROVIDER_LABEL: Record<Provider, string> = {
  youtube: "YouTube",
  rutube: "Rutube",
  vk: "VK Видео",
  instagram: "Instagram",
}
