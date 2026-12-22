import 'i18next'
import type { en } from './en'

// Type `t()` against the English resource: an unknown key, or a missing
// {{placeholder}} value, is a TypeScript error.
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation'
    resources: { translation: typeof en }
  }
}
