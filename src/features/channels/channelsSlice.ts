import { createSlice, nanoid, type PayloadAction } from "@reduxjs/toolkit"
import type { ParsedSource } from "@/lib/url-parser/parse"
import { defaultChannels } from "./defaultChannels"

export interface Channel {
  id: string
  name: string
  /** Сырая ссылка — хранится для редактирования в форме. */
  url: string
  source: ParsedSource
}

export interface ChannelsState {
  items: Channel[]
}

const initialState: ChannelsState = {
  items: defaultChannels,
}

const channelsSlice = createSlice({
  name: "channels",
  initialState,
  reducers: {
    channelAdded: {
      reducer(state, action: PayloadAction<Channel>) {
        state.items.push(action.payload)
      },
      prepare(input: { name: string; url: string; source: ParsedSource }) {
        return { payload: { id: nanoid(), ...input } }
      },
    },
    channelUpdated(
      state,
      action: PayloadAction<{
        id: string
        name: string
        url: string
        source: ParsedSource
      }>
    ) {
      const ch = state.items.find((c) => c.id === action.payload.id)
      if (ch) {
        ch.name = action.payload.name
        ch.url = action.payload.url
        ch.source = action.payload.source
      }
    },
    channelRemoved(state, action: PayloadAction<string>) {
      state.items = state.items.filter((c) => c.id !== action.payload)
    },
    channelMoved(
      state,
      action: PayloadAction<{ from: number; to: number }>
    ) {
      const { from, to } = action.payload
      if (to < 0 || to >= state.items.length) return
      const [moved] = state.items.splice(from, 1)
      state.items.splice(to, 0, moved)
    },
    channelsReplaced(state, action: PayloadAction<Channel[]>) {
      state.items = action.payload
    },
  },
})

export const {
  channelAdded,
  channelUpdated,
  channelRemoved,
  channelMoved,
  channelsReplaced,
} = channelsSlice.actions

export default channelsSlice.reducer
