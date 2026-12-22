import type { RoomType } from '../../api'
import { formatCheckInTime } from '../../lib/format'
import { roomAvailability } from './availability'

interface RoomListProps {
  rooms: RoomType[]
  selectedRoomTypeId: string | null
  onSelect: (roomTypeId: string) => void
  now: Date
}

const UNAVAILABLE_REASON = {
  'sold-out': 'Fully booked',
  'checkin-passed': 'Check-in time has passed',
} as const

export function RoomList({ rooms, selectedRoomTypeId, onSelect, now }: RoomListProps) {
  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 font-semibold">Room type</legend>
      {rooms.map((room) => {
        const availability = roomAvailability(room, now)
        const disabled = availability !== 'available'
        const inputId = `room-${room.id}`
        return (
          <label
            key={room.id}
            htmlFor={inputId}
            className={`flex items-start gap-3 rounded border p-3 ${
              disabled ? 'cursor-not-allowed bg-gray-100 text-gray-600' : 'cursor-pointer hover:border-orange-600'
            } ${selectedRoomTypeId === room.id ? 'border-orange-600 ring-1 ring-orange-600' : 'border-gray-300'}`}
          >
            <input
              id={inputId}
              type="radio"
              name="roomType"
              value={room.id}
              checked={selectedRoomTypeId === room.id}
              disabled={disabled}
              onChange={() => onSelect(room.id)}
              className="mt-1"
            />
            <span className="flex-1">
              <span className="block font-medium">{room.name}</span>
              <span className="block text-sm">Check-in {formatCheckInTime(room.date, room.checkInTime)}</span>
              <span className="block text-sm">
                {room.remainingRooms} of {room.totalRooms} rooms left
              </span>
              {disabled && (
                <span className="block text-sm font-medium text-red-700">{UNAVAILABLE_REASON[availability]}</span>
              )}
            </span>
          </label>
        )
      })}
    </fieldset>
  )
}
