import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { en } from './en'
import { ml } from './ml'

export const resources = {
  en: { translation: en },
  ml: { translation: ml },
} as const

// Resources are bundled, so initialisation is synchronous and `t` works at once.
// Kept free of store imports, so non-React code (validation) can use it too.
void i18n.use(initReactI18next).init({
  resources,
  lng: 'en',
  fallbackLng: 'en',
  supportedLngs: ['en', 'ml'],
  // React already escapes text it renders.
  interpolation: { escapeValue: false },
})

export { i18n }
