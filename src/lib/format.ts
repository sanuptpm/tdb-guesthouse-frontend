import { checkInInstant, IST_TIME_ZONE } from '../api/time'
import type { TFunction } from 'i18next'
import type { ApiErrorPayload } from '../store/apiSlice'

/** 'YYYY-MM-DD' night → e.g. 'Wed, 23 Dec', always in IST. */
export function formatNight(date: string, locale = 'en-IN'): string {
  return new Intl.DateTimeFormat(locale, {
    timeZone: IST_TIME_ZONE,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(checkInInstant(date, '12:00'))
}

/** IST check-in time → e.g. '2:00 pm'. */
export function formatCheckInTime(date: string, checkInTime: string, locale = 'en-IN'): string {
  return new Intl.DateTimeFormat(locale, {
    timeZone: IST_TIME_ZONE,
    hour: 'numeric',
    minute: '2-digit',
  }).format(checkInInstant(date, checkInTime))
}

/** IST clock time 'HH:mm' (not tied to a night) → e.g. '4:00 am'. */
export function formatClockTime(time: string, locale = 'en-IN'): string {
  return formatCheckInTime('2000-01-01', time, locale)
}

/** User-facing message for an RTK Query error, in the chosen language. */
const ERROR_CODES: readonly ApiErrorPayload['code'][] = [
  'NETWORK',
  'NOT_FOUND',
  'VALIDATION',
  'SOLD_OUT',
  'CHECKIN_PASSED',
  'UNKNOWN',
]

export function errorMessage(error: unknown, t: TFunction): string {
  const code =
    error && typeof error === 'object' && 'code' in error
      ? ERROR_CODES.find((c) => c === error.code)
      : undefined
  return t(`errors.${code ?? 'UNKNOWN'}`)
}
