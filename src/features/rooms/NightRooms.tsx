import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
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

  // After a successful booking, move focus to its confirmation, so keyboard and
  // screen reader users land on the result instead of a form that was just reset.
  const confirmationRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (lastBooking) confirmationRef.current?.focus()
  }, [lastBooking])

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

      {/* Always rendered: screen readers reliably announce changes to a live region
          that is already on the page, less so one inserted together with its text. */}
      <div role="status">
        {lastBooking && (
          <div className="rounded border border-green-300 bg-green-50 p-3 text-green-900">
            <h3 ref={confirmationRef} tabIndex={-1} className="font-semibold">
              {t.bookingConfirmed(lastBooking.id)}
            </h3>
            <p>
              {t.bookingSummary(
                lastBooking.rooms,
                selectedRoom?.name ?? '',
                guestHouseName,
                formatNight(lastBooking.date, t.locale),
              )}
            </p>
            <Link to="/bookings" className="mt-1 inline-block font-medium underline">
              {t.viewMyBookings}
            </Link>
          </div>
        )}
      </div>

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
