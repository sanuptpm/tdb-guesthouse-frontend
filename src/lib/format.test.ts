import { toIstDate, upcomingNights } from '../api/time'
import { formatCheckInTime, formatNight } from './format'

// Pretend the device is in California (UTC−8), far from IST (UTC+5:30).
beforeAll(() => {
  vi.stubEnv('TZ', 'America/Los_Angeles')
})
afterAll(() => {
  vi.unstubAllEnvs()
})

describe('dates and times are shown in IST whatever the device time zone', () => {
  it('the device really is in another time zone for this test', () => {
    expect(new Date('2026-12-25T00:00:00Z').getTimezoneOffset()).toBe(480)
  })

  it('formats a check-in time as IST wall-clock time', () => {
    expect(formatCheckInTime('2026-12-25', '14:00')).toMatch(/^2:00\s?pm$/i)
    // 05:00 IST is 15:30 the previous day in California; still shows 5:00 am.
    expect(formatCheckInTime('2026-12-25', '05:00')).toMatch(/^5:00\s?am$/i)
  })

  it('formats a night as its IST calendar date', () => {
    expect(formatNight('2026-12-25')).toBe('Fri, 25 Dec')
  })

  it('works out "today" in IST, not from the device or UTC', () => {
    // 01:30 IST on 25 Dec is still 24 Dec in UTC and in California.
    expect(toIstDate(new Date('2026-12-24T20:00:00Z'))).toBe('2026-12-25')
    expect(upcomingNights(2, new Date('2026-12-24T20:00:00Z'))).toEqual(['2026-12-25', '2026-12-26'])
  })
})
