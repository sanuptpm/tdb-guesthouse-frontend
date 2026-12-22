import { apiConfig } from './config'
import { db } from './db'
import { isCheckInPassed } from '@/shared/lib/time'
import {
  ApiError,
  type Announcement,
  type Booking,
  type BookingRequest,
  type BookingSummary,
  type GuestHouse,
  type GuestHouseInfo,
  type Page,
  type PageRequest,
  type RoomType,
} from './types'
import { isValidName, isValidPhone, normalizePhone } from '@/shared/lib/validation'

function randomDelayMs(): number {
  const { minDelayMs, maxDelayMs } = apiConfig
  return minDelayMs + Math.random() * (maxDelayMs - minDelayMs)
}

const networkError = () => new ApiError('NETWORK', 'Network error. Please try again.')

/**
 * Run an operation like a call over an unreliable network: after a random delay,
 * fail at the configured rate, otherwise run it. Results are deep copies, so
 * callers can never mutate the stored data.
 *
 * For writes (`canLoseResponse`), some failures happen after the operation has
 * been applied: the server did the work but the client still sees an error.
 */
function simulate<T>(operation: () => T, { canLoseResponse = false } = {}): Promise<T> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const fails = Math.random() < apiConfig.failureRate
      const loseResponse = fails && canLoseResponse && Math.random() < apiConfig.lostResponseShare
      if (fails && !loseResponse) {
        reject(networkError())
        return
      }
      try {
        const result = structuredClone(operation())
        if (loseResponse) reject(networkError())
        else resolve(result)
      } catch (error) {
        reject(error)
      }
    }, randomDelayMs())
  })
}

function sameBookingDetails(booking: Booking, request: BookingRequest): boolean {
  return (
    booking.guestHouseId === request.guestHouseId &&
    booking.roomTypeId === request.roomTypeId &&
    booking.date === request.date &&
    booking.rooms === request.rooms &&
    booking.name === request.name.trim() &&
    booking.phone === normalizePhone(request.phone)
  )
}

export const MAX_PAGE_SIZE = 50
export const DEFAULT_PAGE: PageRequest = { page: 1, pageSize: 10 }

/** Cut one page out of a sorted list. A page past the end returns the last page. */
function paginate<T>(list: T[], { page, pageSize }: PageRequest): Page<T> {
  if (!Number.isInteger(page) || page < 1 || !Number.isInteger(pageSize) || pageSize < 1 || pageSize > MAX_PAGE_SIZE) {
    throw new ApiError('VALIDATION', `page must be 1 or more and pageSize 1 to ${MAX_PAGE_SIZE}.`)
  }
  const lastPage = Math.max(1, Math.ceil(list.length / pageSize))
  const current = Math.min(page, lastPage)
  const start = (current - 1) * pageSize
  return { items: list.slice(start, start + pageSize), total: list.length, page: current, pageSize }
}

function findRoomType(roomTypeId: string): RoomType {
  const roomType = db.rooms.find((r) => r.id === roomTypeId)
  if (!roomType) throw new ApiError('NOT_FOUND', 'This room type does not exist.')
  return roomType
}

export function getGuestHouses(): Promise<GuestHouse[]> {
  return simulate(() => db.guestHouses)
}

export function getRooms(guestHouseId: string, date: string): Promise<RoomType[]> {
  return simulate(() => {
    if (!db.guestHouses.some((g) => g.id === guestHouseId)) {
      throw new ApiError('NOT_FOUND', 'This guest house does not exist.')
    }
    return db.rooms.filter((r) => r.guestHouseId === guestHouseId && r.date === date)
  })
}

/** Temple details, darshan timings, house rules and room facilities for a guest house. */
export function getGuestHouseInfo(guestHouseId: string): Promise<GuestHouseInfo> {
  return simulate(() => {
    const info = db.guestHouseInfo.find((i) => i.guestHouseId === guestHouseId)
    if (!info) throw new ApiError('NOT_FOUND', 'No information is published for this guest house.')
    return info
  })
}

/**
 * Published notices, one page at a time: those about `guestHouseId` (if given)
 * first, then the rest; newest first within each.
 */
export function getAnnouncements(
  { guestHouseId = null, ...pageRequest }: Partial<PageRequest> & { guestHouseId?: string | null } = {},
): Promise<Page<Announcement>> {
  return simulate(() => {
    const isSelected = (n: Announcement) => guestHouseId !== null && n.guestHouseId === guestHouseId
    const sorted = [...db.announcements].sort(
      (a, b) => Number(isSelected(b)) - Number(isSelected(a)) || b.publishedOn.localeCompare(a.publishedOn),
    )
    return paginate(sorted, { ...DEFAULT_PAGE, ...pageRequest })
  })
}

export function createBooking(request: BookingRequest): Promise<Booking> {
  return simulate(() => {
    if (!request.idempotencyKey) {
      throw new ApiError('VALIDATION', 'Missing idempotency key.')
    }
    // A retry of a request the server already handled: return the original booking
    // instead of booking again (even if rooms have since sold out or check-in passed).
    const existingId = db.bookingIdsByIdempotencyKey[request.idempotencyKey]
    if (existingId) {
      const existing = db.bookings.find((b) => b.id === existingId)!
      if (!sameBookingDetails(existing, request)) {
        throw new ApiError('VALIDATION', 'This request key was already used for a different booking.')
      }
      return existing
    }

    const roomType = findRoomType(request.roomTypeId)
    if (roomType.guestHouseId !== request.guestHouseId || roomType.date !== request.date) {
      throw new ApiError('NOT_FOUND', 'This room type is not available at that guest house on that night.')
    }
    // Re-validate on the "server": the client cannot be trusted.
    if (!isValidName(request.name) || !isValidPhone(request.phone)) {
      throw new ApiError('VALIDATION', 'Please check your name and phone number.')
    }
    if (!Number.isInteger(request.rooms) || request.rooms < 1) {
      throw new ApiError('VALIDATION', 'Number of rooms must be at least 1.')
    }
    if (isCheckInPassed(roomType.date, roomType.checkInTime)) {
      throw new ApiError('CHECKIN_PASSED', 'Check-in time for this night has passed.')
    }
    // Availability can change between loading the list and booking.
    if (request.rooms > roomType.remainingRooms) {
      throw new ApiError(
        'SOLD_OUT',
        roomType.remainingRooms === 0
          ? 'This room type is fully booked.'
          : `Only ${roomType.remainingRooms} rooms are left.`,
      )
    }

    roomType.remainingRooms -= request.rooms
    const booking: Booking = {
      id: `BK-${String(db.nextBookingNumber++).padStart(4, '0')}`,
      guestHouseId: request.guestHouseId,
      roomTypeId: request.roomTypeId,
      date: request.date,
      name: request.name.trim(),
      phone: normalizePhone(request.phone),
      rooms: request.rooms,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    }
    db.bookings.push(booking)
    db.bookingIdsByIdempotencyKey[request.idempotencyKey] = booking.id
    return booking
  }, { canLoseResponse: true })
}

/**
 * A devotee's bookings, oldest night first. Each comes with the guest house name,
 * room type name and check-in time, so the client needs only one call to show them.
 */
/** A phone number's bookings, one page at a time, by night (then booking time). */
export function getBookings(phone: string, pageRequest: Partial<PageRequest> = {}): Promise<Page<BookingSummary>> {
  return simulate(() => {
    const normalized = normalizePhone(phone)
    const bookings = db.bookings
      .filter((b) => b.phone === normalized)
      .sort((a, b) => a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt))
      .map((booking) => {
        const roomType = findRoomType(booking.roomTypeId)
        const guestHouse = db.guestHouses.find((g) => g.id === booking.guestHouseId)
        return {
          ...booking,
          guestHouseName: guestHouse?.name ?? booking.guestHouseId,
          roomTypeName: roomType.name,
          checkInTime: roomType.checkInTime,
        }
      })
    return paginate(bookings, { ...DEFAULT_PAGE, ...pageRequest })
  })
}

export function cancelBooking(bookingId: string): Promise<Booking> {
  return simulate(() => {
    const booking = db.bookings.find((b) => b.id === bookingId)
    if (!booking) throw new ApiError('NOT_FOUND', 'This booking does not exist.')
    if (booking.status === 'cancelled') return booking

    const roomType = findRoomType(booking.roomTypeId)
    if (isCheckInPassed(roomType.date, roomType.checkInTime)) {
      throw new ApiError('CHECKIN_PASSED', 'Check-in time has passed, so this booking can no longer be cancelled.')
    }

    booking.status = 'cancelled'
    roomType.remainingRooms += booking.rooms
    return booking
  })
}
