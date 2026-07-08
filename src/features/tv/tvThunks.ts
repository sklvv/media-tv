import type { AppThunk } from "@/app/store"
import {
  switchingStarted,
  switchingEnded,
  channelSelected,
  powerToggled,
  powerOffCompleted,
  poweredOn,
} from "./tvSlice"

/** Длительность помех при переключении канала (мс). */
export const SWITCH_NOISE_MS = 650
/** Длительность помех/вспышки при включении (мс). */
export const POWER_ON_NOISE_MS = 500
/** Длительность CRT-коллапса при выключении (мс). */
export const POWER_OFF_MS = 420

export const switchToChannel =
  (id: string): AppThunk =>
  (dispatch, getState) => {
    if (getState().tv.currentChannelId === id && getState().tv.osd === "channel") {
      // тот же канал — просто показать OSD заново
      dispatch(switchingEnded())
      return
    }
    dispatch(switchingStarted())
    dispatch(channelSelected(id))
    setTimeout(() => dispatch(switchingEnded()), SWITCH_NOISE_MS)
  }

export const channelUp = (): AppThunk => (dispatch, getState) => {
  const { items } = getState().channels
  if (!items.length) return
  const cur = getState().tv.currentChannelId
  const idx = items.findIndex((c) => c.id === cur)
  const next = items[idx === -1 ? 0 : (idx + 1) % items.length]
  dispatch(switchToChannel(next.id))
}

export const channelDown = (): AppThunk => (dispatch, getState) => {
  const { items } = getState().channels
  if (!items.length) return
  const cur = getState().tv.currentChannelId
  const idx = items.findIndex((c) => c.id === cur)
  const prev = items[idx <= 0 ? items.length - 1 : idx - 1]
  dispatch(switchToChannel(prev.id))
}

/** Прыжок на канал с номером n (1-based) — для клавиатуры. */
export const jumpToChannel =
  (n: number): AppThunk =>
  (dispatch, getState) => {
    const { items } = getState().channels
    const ch = items[n - 1]
    if (ch) dispatch(switchToChannel(ch.id))
  }

export const togglePower = (): AppThunk => (dispatch, getState) => {
  const { power } = getState().tv
  if (power === "off") {
    // Включение: выбрать канал (последний/первый), вспышка + помехи
    const { currentChannelId } = getState().tv
    const { items } = getState().channels
    dispatch(poweredOn())
    const valid =
      currentChannelId && items.some((c) => c.id === currentChannelId)
    if (!valid && items.length) {
      dispatch(channelSelected(items[0].id))
    }
    dispatch(switchingStarted())
    setTimeout(() => dispatch(switchingEnded()), POWER_ON_NOISE_MS)
  } else if (power === "on") {
    // Выключение: CRT-коллапс, затем полный off
    dispatch(powerToggled()) // → 'turning-off'
    setTimeout(() => dispatch(powerOffCompleted()), POWER_OFF_MS)
  }
}
