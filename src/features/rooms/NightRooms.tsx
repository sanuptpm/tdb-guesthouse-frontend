import { useState } from 'react'
import type { Booking } from '../../api'
import { useT } from '../../i18n'
import { errorMessage, formatNight } from '../../lib/format'
import { useNow } from '../../lib/useNow'
import { useGetRoomsQuery } from '../../store/apiSlice'
import { BookingForm } from '../booking/BookingForm'
import { roomAvailability } from './availability'
import { RoomList } from './RoomList'

function isNotFound(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 'NOT_FOUND'
}

interface NightRoomsProps {
  guestHouseId: string
  guestHouseName: string
  date: string
}

/**
 * Rooms, booking form and confirmation for one guest house + night.
 * The parent renders it with key={guestHouseId|date}, so any selection change
 * (including browser Back/Forward) starts with no room type selected.
 */
export function NightRooms({ guestHouseId, guestHouseName, date }: NightRoomsProps) {
  const t = useT()
  const [selectedRoomTypeId, setSelectedRoomTypeId] = useState<string | null>(null)
  const [lastBooking, setLastBooking] = useState<Booking | null>(null)
  const now = useNow()

  const rooms = useGetRoomsQuery({ guestHouseId, date })
  // `currentData` is only ever the result for the current arguments. `data` would keep
  // showing the previous selection's rooms while the new ones load.
  const roomList = rooms.currentData
  const selectedRoom = roomList?.find((r) => r.id === selectedRoomTypeId)
  const canBookSelected = selectedRoom !== undefined && roomAvailability(selectedRoom, now) === 'available'

  // An unknown guest house (e.g. from a bad shared link) is explained by RoomSearch's
  // notice. Showing "Couldn't load rooms" + Retry here as well would be misleading.
  if (rooms.isError && isNotFound(rooms.error)) return null

  function selectRoomType(id: string) {
    setSelectedRoomTypeId(id)
    setLastBooking(null)
  }

  return (
    <>
      {rooms.isError ? (
        <div role="alert" className="rounded border border-red-300 bg-red-50 p-3 text-red-800">
          {t.loadRoomsFailed} {errorMessage(rooms.error, t)}{' '}
          <button type="button" className="font-medium underline" onClick={() => rooms.refetch()}>
            {t.retry}
          </button>
        </div>
      ) : !roomList ? (
        <p role="status">{t.loadingRooms}</p>
      ) : roomList.length === 0 ? (
        <p>{t.noRooms}</p>
      ) : (
        <RoomList rooms={roomList} selectedRoomTypeId={selectedRoomTypeId} onSelect={selectRoomType} now={now} />
      )}

      {lastBooking && (
        <div role="status" className="rounded border border-green-300 bg-green-50 p-3 text-green-900">
          <p className="font-semibold">{t.bookingConfirmed(lastBooking.id)}</p>
          <p>
            {t.bookingSummary(
              lastBooking.rooms,
              selectedRoom?.name ?? '',
              guestHouseName,
              formatNight(lastBooking.date, t.locale),
            )}
          </p>
        </div>
      )}

      {/* Stays mounted if the room becomes unbookable, so a failed booking can still be retried. */}
      {selectedRoom && (
        <BookingForm
          key={selectedRoom.id}
          room={selectedRoom}
          bookable={canBookSelected}
          onBooked={setLastBooking}
        />
      )}
    </>
  )
}
