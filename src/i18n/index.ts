import { useAppSelector } from '../store/hooks'
import type { Language } from '../store/settingsSlice'
import { en, type Messages } from './en'
import { ml } from './ml'

export type { Messages }

export const messages: Record<Language, Messages> = { en, ml }

/** Interface text in the devotee's chosen language. */
export function useT(): Messages {
  return messages[useAppSelector((state) => state.settings.language)]
}
