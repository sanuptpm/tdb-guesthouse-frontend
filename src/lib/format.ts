import { checkInInstant, IST_TIME_ZONE } from '../api/time'
import type { Messages } from '../i18n/en'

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
export function errorMessage(error: unknown, t: Messages): string {
  if (error && typeof error === 'object' && 'code' in error && typeof error.code === 'string' && error.code in t.errors) {
    return t.errors[error.code as keyof Messages['errors']]
  }
  return t.errors.UNKNOWN
}
