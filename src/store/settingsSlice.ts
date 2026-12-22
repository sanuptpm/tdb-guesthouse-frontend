import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export type Language = 'en' | 'ml'

export interface SettingsState {
  language: Language
}

const initialState: SettingsState = { language: 'en' }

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
