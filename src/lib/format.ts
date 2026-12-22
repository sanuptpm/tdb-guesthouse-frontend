import { checkInInstant, IST_TIME_ZONE } from '../api/time'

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

/** Best-effort user-facing message from an RTK Query error. */
export function errorMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'message' in error && typeof error.message === 'string') {
    return error.message
  }
  return 'Something went wrong. Please try again.'
}
