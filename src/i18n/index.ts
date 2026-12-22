import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import type { LocalizedText } from '../api'
import { useAppSelector } from '../store/hooks'
import { LANGUAGE_STORAGE_KEY, type Language } from '../store/settingsSlice'
import { i18n } from './setup'

export { i18n }

/**
 * Interface text in the devotee's chosen language. The language lives in Redux
 * (it is remembered in localStorage, and tests set it through the store), so each
 * render asks i18next for that language explicitly instead of relying on
 * i18next's own global language catching up after an effect.
 */
export function useT() {
  const language = useAppSelector((state) => state.settings.language)
  return useTranslation(undefined, { lng: language }).t
}

/** Picks the chosen language from published (server) text. */
export function useLocalized(): (text: LocalizedText) => string {
  const language = useAppSelector((state) => state.settings.language)
  return (text) => text[language]
}

/**
 * Keep the page in step with the chosen language: tell i18next, remember it for
 * the next visit, and set <html lang> so screen readers pronounce the text correctly.
 */
export function useLanguageEffects(): void {
  const language = useAppSelector((state) => state.settings.language)
  useEffect(() => {
    void i18n.changeLanguage(language satisfies Language)
    document.documentElement.lang = language
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, language)
    } catch {
      // Not remembered if storage is unavailable; the app still works.
    }
  }, [language])
}
