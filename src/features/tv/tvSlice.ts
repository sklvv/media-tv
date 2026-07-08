import { createSlice, type PayloadAction } from "@reduxjs/toolkit"
import { DEFAULT_TV_MODEL, type TvModelId } from "./tvModels"

export type Power = "on" | "off" | "turning-off"
export type Osd = "channel" | "volume" | "volume-blocked" | "none"

export interface TvState {
  power: Power
  /** 0..100, шаг 10 */
  volume: number
  currentChannelId: string | null
  /** true во время помех при переключении/включении */
  switching: boolean
  osd: Osd
  /** Модель телевизора (внешний вид корпуса) */
  model: TvModelId
}

const initialState: TvState = {
  power: "off",
  volume: 60,
  currentChannelId: null,
  switching: false,
  osd: "none",
  model: DEFAULT_TV_MODEL,
}

const VOLUME_STEP = 10

function clampVolume(v: number): number {
  return Math.max(0, Math.min(100, v))
}

const tvSlice = createSlice({
  name: "tv",
  initialState,
  reducers: {
    powerToggled(state) {
      state.power = state.power === "off" ? "on" : "turning-off"
    },
    // Завершение CRT-анимации выключения
    powerOffCompleted(state) {
      state.power = "off"
      state.switching = false
      state.osd = "none"
    },
    poweredOn(state) {
      state.power = "on"
    },
    volumeChanged(state, action: PayloadAction<number>) {
      state.volume = clampVolume(action.payload)
    },
    volumeUp(state) {
      state.volume = clampVolume(state.volume + VOLUME_STEP)
      state.osd = "volume"
    },
    volumeDown(state) {
      state.volume = clampVolume(state.volume - VOLUME_STEP)
      state.osd = "volume"
    },
    channelSelected(state, action: PayloadAction<string>) {
      state.currentChannelId = action.payload
    },
    switchingStarted(state) {
      state.switching = true
    },
    switchingEnded(state) {
      state.switching = false
      state.osd = "channel"
    },
    osdShown(state, action: PayloadAction<Osd>) {
      state.osd = action.payload
    },
    osdHidden(state) {
      state.osd = "none"
    },
    modelChanged(state, action: PayloadAction<TvModelId>) {
      state.model = action.payload
    },
  },
})

export const {
  powerToggled,
  powerOffCompleted,
  poweredOn,
  volumeChanged,
  volumeUp,
  volumeDown,
  channelSelected,
  switchingStarted,
  switchingEnded,
  osdShown,
  osdHidden,
  modelChanged,
} = tvSlice.actions

export default tvSlice.reducer
