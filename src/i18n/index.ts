import { useEffect } from 'react'
import type { LocalizedText } from '../api'
import { useAppSelector } from '../store/hooks'
import { LANGUAGE_STORAGE_KEY, type Language } from '../store/settingsSlice'
import { en, type Messages } from './en'
import { ml } from './ml'

export type { Messages }

export const messages: Record<Language, Messages> = { en, ml }

/** Interface text in the devotee's chosen language. */
export function useT(): Messages {
  return messages[useAppSelector((state) => state.settings.language)]
}

/** Picks the chosen language from published (server) text. */
export function useLocalized(): (text: LocalizedText) => string {
  const language = useAppSelector((state) => state.settings.language)
  return (text) => text[language]
}

/**
 * Keep the page in step with the chosen language: remember it for the next visit,
 * and set <html lang> so screen readers pronounce the text correctly.
 */
export function useLanguageEffects(): void {
  const language = useAppSelector((state) => state.settings.language)
  useEffect(() => {
    document.documentElement.lang = language
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, language)
    } catch {
      // Not remembered if storage is unavailable; the app still works.
    }
  }, [language])
}
