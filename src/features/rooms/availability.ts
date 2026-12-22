import { isCheckInPassed } from '../../api/time'
import type { RoomType } from '../../api'

/** Nights a devotee can choose from: tonight plus the next six. */
export const BOOKING_WINDOW_NIGHTS = 7

export type RoomAvailability = 'available' | 'sold-out' | 'checkin-passed'

export function roomAvailability(room: RoomType, now: Date = new Date()): RoomAvailability {
  if (isCheckInPassed(room.date, room.checkInTime, now)) return 'checkin-passed'
  if (room.remainingRooms <= 0) return 'sold-out'
  return 'available'
}
