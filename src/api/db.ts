import { createSeedDb } from './seed'
import type { Announcement, Booking, GuestHouse, GuestHouseInfo, RoomType } from './types'

/** The in-memory "server" data. Only the mock API reads or writes it. */
export interface Db {
  guestHouses: GuestHouse[]
  rooms: RoomType[]
  bookings: Booking[]
  nextBookingNumber: number
  /** idempotencyKey → booking id, for bookings already created. */
  bookingIdsByIdempotencyKey: Record<string, string>
  /** Published content. */
  guestHouseInfo: GuestHouseInfo[]
  announcements: Announcement[]
}

export let db: Db = createSeedDb()

/** Replace all data with a fresh seed (or the given data), e.g. between tests. */
export function resetDb(data: Db = createSeedDb()): void {
  db = data
}
