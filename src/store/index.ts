import { combineReducers, configureStore } from '@reduxjs/toolkit'
import { api } from './apiSlice'

const rootReducer = combineReducers({
  [api.reducerPath]: api.reducer,
})

export type RootState = ReturnType<typeof rootReducer>

/** Create a store. Tests call this for a fresh store each, so cached data never leaks between tests. */
export function setupStore(preloadedState?: Partial<RootState>) {
  return configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(api.middleware),
    preloadedState,
  })
}

export type AppStore = ReturnType<typeof setupStore>
export type AppDispatch = AppStore['dispatch']
