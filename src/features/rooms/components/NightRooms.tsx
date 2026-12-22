import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Booking } from '@/api'
import { useT } from '@/shared/i18n'
import { errorMessage, formatNight } from '@/shared/lib/format'
import { useNow } from '@/shared/lib/useNow'
import { useGetGuestHouseInfoQuery, useGetRoomsQuery } from '@/shared/api/baseApi'
import { BookingForm } from '@/features/booking/components/BookingForm'
import { roomAvailability } from '@/features/rooms/model/availability'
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
  // Shares the cached request with the info panel. Optional: rooms show without it.
  const facilities = useGetGuestHouseInfoQuery(guestHouseId).currentData?.roomFacilities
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
        <div role="alert" className="rounded-xl border border-red-300 bg-red-50 p-3 text-red-800">
          {t('loadRoomsFailed')} {errorMessage(rooms.error, t)}{' '}
          <button type="button" className="font-medium underline" onClick={() => rooms.refetch()}>
            {t('retry')}
          </button>
        </div>
      ) : !roomList ? (
        <p role="status" className="flex items-center gap-2 text-stone-600">
          <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-maroon-700 border-t-transparent" />
          {t('loadingRooms')}
        </p>
      ) : roomList.length === 0 ? (
        <p>{t('noRooms')}</p>
      ) : (
        <RoomList
          rooms={roomList}
          facilities={facilities}
          selectedRoomTypeId={selectedRoomTypeId}
          onSelect={selectRoomType}
          now={now}
        />
      )}

      {/* Always rendered: screen readers reliably announce changes to a live region
          that is already on the page, less so one inserted together with its text. */}
      <div role="status">
        {lastBooking && (
          <div className="rounded-2xl border border-green-300 bg-green-50 p-5 text-green-900 shadow-sm">
            <h3 ref={confirmationRef} tabIndex={-1} className="flex items-center gap-2 text-lg font-bold">
              <span aria-hidden="true" className="grid h-7 w-7 place-items-center rounded-full bg-green-700 text-white">✓</span>
              {t('bookingConfirmed', { id: lastBooking.id })}
            </h3>
            <p>
              {t('bookingSummary', {
                rooms: lastBooking.rooms,
                roomType: selectedRoom?.name ?? '',
                guestHouse: guestHouseName,
                night: formatNight(lastBooking.date, t('locale')),
              })}
            </p>
            <Link to="/bookings" className="mt-3 inline-block rounded-lg bg-green-800 px-4 py-2 font-semibold text-white hover:bg-green-900">
              {t('viewMyBookings')}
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
