import type { Db } from './db'
import { createAnnouncements, GUEST_HOUSE_INFO } from './content'
import { addDays, toIstDate, toIstTime, upcomingNights } from '@/shared/lib/time'
import type { Booking, GuestHouse, RoomType } from './types'

export const SEED_NIGHTS = 7

export const GUEST_HOUSES: GuestHouse[] = [
  { id: 'sannidhanam', name: 'Sannidhanam Guest House', temple: 'Sabarimala' },
  { id: 'pamba', name: 'Pamba Guest House', temple: 'Sabarimala' },
  { id: 'ettumanoor', name: 'Ettumanoor Guest House', temple: 'Ettumanoor Mahadeva Temple' },
]

const ROOM_TEMPLATES = [
  { key: 'dormitory', name: 'Dormitory Bed', checkInTime: '12:00', totalRooms: 40 },
  { key: 'double', name: 'Double Room', checkInTime: '14:00', totalRooms: 10 },
  { key: 'family', name: 'Family Room', checkInTime: '14:00', totalRooms: 6 },
] as const

/** Phone used by the seeded bookings, so "My bookings" has data to show. */
export const SEED_PHONE = '9876543210'

export function roomTypeId(guestHouseId: string, date: string, key: string): string {
  return `${guestHouseId}-${date}-${key}`
}

/**
 * Build fresh seed data relative to "now", so the special cases below hold
 * whenever the app runs:
 * - Sannidhanam, tonight: check-in was an hour ago (check-in passed).
 * - Sannidhanam, night 2 (tomorrow): Double Room has 8 of 10 left.
 * - Sannidhanam, night 3: Double Room is fully booked.
 * - Pamba, night 4: every room type is fully booked.
 */
export function createSeedDb(now: Date = new Date()): Db {
  const nights = upcomingNights(SEED_NIGHTS, now)
  const today = nights[0]

  // An hour ago in IST; if that was yesterday, use midnight (still in the past).
  const anHourAgo = new Date(now.getTime() - 60 * 60 * 1000)
  const pastCheckInTime = toIstDate(anHourAgo) === today ? toIstTime(anHourAgo) : '00:00'

  const rooms: RoomType[] = []
  GUEST_HOUSES.forEach((house, houseIndex) => {
    nights.forEach((date, nightIndex) => {
      ROOM_TEMPLATES.forEach((template, typeIndex) => {
        // Deterministic "already booked" count, always leaving at least one room.
        const booked = (nightIndex * 3 + houseIndex * 5 + typeIndex * 7) % template.totalRooms
        let remainingRooms = Math.max(1, template.totalRooms - booked)
        let checkInTime: string = template.checkInTime

        if (house.id === 'sannidhanam' && nightIndex === 0) checkInTime = pastCheckInTime
        if (house.id === 'sannidhanam' && nightIndex === 1 && template.key === 'double') remainingRooms = 8
        if (house.id === 'sannidhanam' && nightIndex === 2 && template.key === 'double') remainingRooms = 0
        if (house.id === 'pamba' && nightIndex === 3) remainingRooms = 0

        rooms.push({
          id: roomTypeId(house.id, date, template.key),
          guestHouseId: house.id,
          date,
          typeKey: template.key,
          name: template.name,
          checkInTime,
          totalRooms: template.totalRooms,
          remainingRooms,
        })
      })
    })
  })

  const createdAt = new Date(`${addDays(today, -3)}T10:00:00+05:30`).toISOString()
  const bookings: Booking[] = [
    {
      id: 'BK-0001',
      guestHouseId: 'sannidhanam',
      roomTypeId: roomTypeId('sannidhanam', today, 'family'),
      date: today,
      name: 'Lakshmi Nair',
      phone: SEED_PHONE,
      rooms: 1,
      status: 'confirmed',
      createdAt,
    },
    {
      id: 'BK-0002',
      guestHouseId: 'ettumanoor',
      roomTypeId: roomTypeId('ettumanoor', nights[4], 'double'),
      date: nights[4],
      name: 'Lakshmi Nair',
      phone: SEED_PHONE,
      rooms: 2,
      status: 'confirmed',
      createdAt,
    },
    // More bookings, so "My bookings" has several pages to show.
    {
      id: 'BK-0003',
      guestHouseId: 'pamba',
      roomTypeId: roomTypeId('pamba', nights[1], 'dormitory'),
      date: nights[1],
      name: 'Lakshmi Nair',
      phone: SEED_PHONE,
      rooms: 3,
      status: 'cancelled',
      createdAt,
    },
    {
      id: 'BK-0004',
      guestHouseId: 'pamba',
      roomTypeId: roomTypeId('pamba', nights[5], 'double'),
      date: nights[5],
      name: 'Lakshmi Nair',
      phone: SEED_PHONE,
      rooms: 1,
      status: 'confirmed',
      createdAt,
    },
    {
      id: 'BK-0005',
      guestHouseId: 'ettumanoor',
      roomTypeId: roomTypeId('ettumanoor', nights[6], 'family'),
      date: nights[6],
      name: 'Lakshmi Nair',
      phone: SEED_PHONE,
      rooms: 1,
      status: 'confirmed',
      createdAt,
    },
  ]

  return {
    guestHouses: structuredClone(GUEST_HOUSES),
    rooms,
    bookings,
    nextBookingNumber: bookings.length + 1,
    bookingIdsByIdempotencyKey: {},
    guestHouseInfo: structuredClone(GUEST_HOUSE_INFO),
    announcements: createAnnouncements(today),
  }
}
