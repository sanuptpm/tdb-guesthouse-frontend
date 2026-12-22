import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export type Language = 'en' | 'ml'

export interface SettingsState {
  language: Language
}

export const LANGUAGE_STORAGE_KEY = 'tdb.language'

/** The language chosen on an earlier visit, or English. */
function savedLanguage(): Language {
  try {
    const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY)
    return saved === 'ml' || saved === 'en' ? saved : 'en'
  } catch {
    return 'en' // storage can be unavailable, e.g. in some private browsing modes
  }
}

// A lazy initial state: read when a store is created, not when this module loads.
const initialState = (): SettingsState => ({ language: savedLanguage() })

export const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    setLanguage(state, action: PayloadAction<Language>) {
      state.language = action.payload
    },
  },
})

export const { setLanguage } = settingsSlice.actions
