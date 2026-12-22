import { apiConfig } from './config'
import { db } from './db'
import { isCheckInPassed } from './time'
import { ApiError, type Booking, type BookingRequest, type GuestHouse, type RoomType } from './types'
import { isValidName, isValidPhone, normalizePhone } from '../lib/validation'

function randomDelayMs(): number {
  const { minDelayMs, maxDelayMs } = apiConfig
  return minDelayMs + Math.random() * (maxDelayMs - minDelayMs)
}

/**
 * Run an operation like a call over an unreliable network: after a random delay,
 * fail at the configured rate, otherwise run it. Results are deep copies, so
 * callers can never mutate the stored data.
 */
function simulate<T>(operation: () => T): Promise<T> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (Math.random() < apiConfig.failureRate) {
        reject(new ApiError('NETWORK', 'Network error. Please try again.'))
        return
      }
      try {
        resolve(structuredClone(operation()))
      } catch (error) {
        reject(error)
      }
    }, randomDelayMs())
  })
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

export function createBooking(request: BookingRequest): Promise<Booking> {
  return simulate(() => {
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
    return booking
  })
}

export function getBookings(phone: string): Promise<Booking[]> {
  return simulate(() => {
    const normalized = normalizePhone(phone)
    return db.bookings
      .filter((b) => b.phone === normalized)
      .sort((a, b) => a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt))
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
