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
  /** Which kind of room this is ('dormitory', 'double', 'family'), the same on every night. */
  typeKey: string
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

/** Published text, in every language the app supports. */
export interface LocalizedText {
  en: string
  ml: string
}

export interface DarshanSession {
  label: LocalizedText
  /** IST, 24-hour 'HH:mm'. */
  opens: string
  closes: string
}

/** What a room type offers. The same on every night. */
export interface RoomFacilities {
  typeKey: string
  /** Most guests allowed per room (per bed for a dormitory). */
  sleeps: number
  features: LocalizedText[]
}

/** Published information about a guest house and the temple it serves. */
export interface GuestHouseInfo {
  guestHouseId: string
  templeName: LocalizedText
  about: LocalizedText
  /** Distance from the guest house to the temple, e.g. '500 m'. */
  distanceToTemple: string
  darshanTimings: DarshanSession[]
  dressCode: LocalizedText
  houseRules: LocalizedText[]
  roomFacilities: RoomFacilities[]
}

export interface Announcement {
  id: string
  /** IST calendar date it was published: 'YYYY-MM-DD'. */
  publishedOn: string
  /** `important` notices are shown highlighted. */
  priority: 'info' | 'important'
  /** The guest house it is about, or null for every guest house. */
  guestHouseId: string | null
  title: LocalizedText
  body: LocalizedText
}

/** Which page of a list to return. Pages are numbered from 1. */
export interface PageRequest {
  page: number
  pageSize: number
}

/** One page of a list, and how long the whole list is. */
export interface Page<T> {
  items: T[]
  /** Items in the whole list, across all pages. */
  total: number
  /** The page actually returned: a page past the end returns the last page. */
  page: number
  pageSize: number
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
