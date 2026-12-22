import type { Booking, GuestHouse, RoomType } from './types'

/** The in-memory "server" data. Only the mock API reads or writes it. */
export interface Db {
  guestHouses: GuestHouse[]
  rooms: RoomType[]
  bookings: Booking[]
  nextBookingNumber: number
}

function emptyDb(): Db {
  return { guestHouses: [], rooms: [], bookings: [], nextBookingNumber: 1 }
}

export let db: Db = emptyDb()

/** Replace all data, e.g. between tests. */
export function resetDb(data: Db = emptyDb()): void {
  db = data
}
