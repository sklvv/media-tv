import { configureStore } from "@reduxjs/toolkit"
import channelsReducer from "@/features/channels/channelsSlice"
import tvReducer from "@/features/tv/tvSlice"
import { loadState, persistenceListener } from "./persistence"

export const store = configureStore({
  reducer: {
    channels: channelsReducer,
    tv: tvReducer,
  },
  preloadedState: loadState(),
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().prepend(persistenceListener.middleware),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
export type AppThunk = (dispatch: AppDispatch, getState: () => RootState) => void
