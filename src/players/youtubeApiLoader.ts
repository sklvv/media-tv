/**
 * Singleton-загрузчик YouTube IFrame Player API. Единственный владелец
 * глобального колбэка onYouTubeIframeAPIReady — иначе несколько плееров
 * перезатирают друг другу инициализацию (и ломаются в StrictMode).
 */
declare global {
  interface Window {
    onYouTubeIframeAPIReady?: () => void
  }
}

let readyPromise: Promise<typeof YT> | null = null

export function loadYouTubeApi(): Promise<typeof YT> {
  if (readyPromise) return readyPromise

  readyPromise = new Promise((resolve) => {
    if (window.YT && window.YT.Player) {
      resolve(window.YT)
      return
    }

    const prev = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      prev?.()
      resolve(window.YT)
    }

    if (!document.getElementById("youtube-iframe-api")) {
      const tag = document.createElement("script")
      tag.id = "youtube-iframe-api"
      tag.src = "https://www.youtube.com/iframe_api"
      document.head.appendChild(tag)
    }
  })

  return readyPromise
}
