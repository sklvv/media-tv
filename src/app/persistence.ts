import { createListenerMiddleware, isAnyOf } from "@reduxjs/toolkit"
import type {
  Channel,
  ChannelsState,
} from "@/features/channels/channelsSlice"
import type { TvState } from "@/features/tv/tvSlice"
import {
  channelAdded,
  channelUpdated,
  channelRemoved,
  channelMoved,
  channelsReplaced,
} from "@/features/channels/channelsSlice"

// Локальная форма состояния — чтобы не импортировать RootState из store
// (иначе цикл store ↔ persistence).
interface AppState {
  channels: ChannelsState
  tv: TvState
}
import {
  volumeChanged,
  volumeUp,
  volumeDown,
  channelSelected,
  modelChanged,
} from "@/features/tv/tvSlice"
import { DEFAULT_TV_MODEL, isTvModelId } from "@/features/tv/tvModels"

const STORAGE_KEY = "media-tv:v1"
const VERSION = 1
const SAVE_DEBOUNCE_MS = 300

interface PersistedState {
  version: number
  channels: Channel[]
  volume: number
  lastChannelId: string | null
  model?: string
}

/** Читает состояние из localStorage для preloadedState стора. */
export function loadState(): AppState | undefined {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return undefined
    const data = JSON.parse(raw) as PersistedState
    if (data.version !== VERSION || !Array.isArray(data.channels)) return undefined

    return {
      channels: { items: data.channels },
      tv: {
        power: "off", // ТВ всегда стартует выключенным (autoplay = user gesture)
        volume: typeof data.volume === "number" ? data.volume : 60,
        currentChannelId: data.lastChannelId ?? null,
        switching: false,
        osd: "none",
        model: isTvModelId(data.model) ? data.model : DEFAULT_TV_MODEL,
      },
    }
  } catch {
    return undefined
  }
}

function saveState(state: AppState) {
  try {
    const payload: PersistedState = {
      version: VERSION,
      channels: state.channels.items,
      volume: state.tv.volume,
      lastChannelId: state.tv.currentChannelId,
      model: state.tv.model,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
  } catch {
    // квота/приватный режим — молча игнорируем
  }
}

export const persistenceListener = createListenerMiddleware()

persistenceListener.startListening({
  matcher: isAnyOf(
    channelAdded,
    channelUpdated,
    channelRemoved,
    channelMoved,
    channelsReplaced,
    volumeChanged,
    volumeUp,
    volumeDown,
    channelSelected,
    modelChanged
  ),
  effect: async (_action, api) => {
    api.cancelActiveListeners()
    await api.delay(SAVE_DEBOUNCE_MS)
    saveState(api.getState() as AppState)
  },
})
