export interface GuestHouse {
  id: string
  name: string
  temple: string
}

/** A room type at a guest house for one night. */
export interface RoomType {
  id: string
  guestHouseId: string
  /** The night, as an IST calendar date: 'YYYY-MM-DD'. */
  date: string
  name: string
  /** Check-in time in IST, 24-hour 'HH:mm'. */
  checkInTime: string
  totalRooms: number
  remainingRooms: number
}

export type BookingStatus = 'confirmed' | 'cancelled'

export interface Booking {
  id: string
  guestHouseId: string
  roomTypeId: string
  date: string
  name: string
  phone: string
  rooms: number
  status: BookingStatus
  createdAt: string
}

/** A booking with the names and check-in time a devotee needs to recognise it. */
export interface BookingSummary extends Booking {
  guestHouseName: string
  roomTypeName: string
  /** Check-in time in IST, 'HH:mm'. */
  checkInTime: string
}

export interface BookingRequest {
  guestHouseId: string
  roomTypeId: string
  date: string
  name: string
  phone: string
  rooms: number
  /**
   * Unique per booking attempt, chosen by the client and reused on retries.
   * The server returns the original booking for a key it has already seen,
   * so a retry after a lost response cannot book twice.
   */
  idempotencyKey: string
}

export type ApiErrorCode = 'NETWORK' | 'NOT_FOUND' | 'VALIDATION' | 'SOLD_OUT' | 'CHECKIN_PASSED'

export class ApiError extends Error {
  readonly code: ApiErrorCode

  constructor(code: ApiErrorCode, message: string) {
    super(message)
    this.name = 'ApiError'
    this.code = code
  }
}
