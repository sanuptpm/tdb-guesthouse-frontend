export const IST_TIME_ZONE = 'Asia/Kolkata'
const IST_OFFSET = '+05:30'

const istDateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: IST_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

const istTimeFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: IST_TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

/** The IST calendar date of an instant, as 'YYYY-MM-DD'. Not toISOString(), which is UTC. */
export function toIstDate(instant: Date): string {
  return istDateFormatter.format(instant)
}

/** The IST wall-clock time of an instant, as 'HH:mm'. */
export function toIstTime(instant: Date): string {
  return istTimeFormatter.format(instant)
}

/** Add whole days to a 'YYYY-MM-DD' date (pure calendar arithmetic). */
export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

/** Tonight and the following nights, as IST dates. */
export function upcomingNights(count: number, now: Date = new Date()): string[] {
  const today = toIstDate(now)
  return Array.from({ length: count }, (_, i) => addDays(today, i))
}

/** The exact instant of an IST date + 'HH:mm' check-in time. */
export function checkInInstant(date: string, checkInTime: string): Date {
  return new Date(`${date}T${checkInTime}:00${IST_OFFSET}`)
}

export function isCheckInPassed(date: string, checkInTime: string, now: Date = new Date()): boolean {
  return checkInInstant(date, checkInTime).getTime() <= now.getTime()
}
