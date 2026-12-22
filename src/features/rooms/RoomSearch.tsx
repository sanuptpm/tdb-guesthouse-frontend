import { useMemo, useState } from 'react'
import type { Booking } from '../../api'
import { upcomingNights } from '../../api/time'
import { BookingForm } from '../booking/BookingForm'
import { errorMessage, formatNight } from '../../lib/format'
import { useNow } from '../../lib/useNow'
import { useGetGuestHousesQuery, useGetRoomsQuery } from '../../store/apiSlice'
import { BOOKING_WINDOW_NIGHTS, roomAvailability } from './availability'
import { RoomList } from './RoomList'

const selectClass = 'mt-1 block w-full rounded border border-gray-400 bg-white p-2'

export function RoomSearch() {
  const nights = useMemo(() => upcomingNights(BOOKING_WINDOW_NIGHTS), [])
  const [guestHouseId, setGuestHouseId] = useState('')
  const [date, setDate] = useState(nights[0])
  const [selectedRoomTypeId, setSelectedRoomTypeId] = useState<string | null>(null)
  const [lastBooking, setLastBooking] = useState<Booking | null>(null)
  const now = useNow()

  const guestHouses = useGetGuestHousesQuery()
  const rooms = useGetRoomsQuery({ guestHouseId, date }, { skip: !guestHouseId })
  // `currentData` is only ever the result for the current arguments, never a previous selection's.
  const roomList = rooms.currentData
  const selectedRoom = roomList?.find((r) => r.id === selectedRoomTypeId)
  const canBookSelected = selectedRoom !== undefined && roomAvailability(selectedRoom, now) === 'available'
  const houseName = guestHouses.data?.find((h) => h.id === guestHouseId)?.name ?? ''

  function changeGuestHouse(id: string) {
    setGuestHouseId(id)
    setSelectedRoomTypeId(null)
    setLastBooking(null)
  }

  function changeNight(night: string) {
    setDate(night)
    setSelectedRoomTypeId(null)
    setLastBooking(null)
  }

  function selectRoomType(id: string) {
    setSelectedRoomTypeId(id)
    setLastBooking(null)
  }

  return (
    <section aria-labelledby="search-heading" className="space-y-4">
      <h2 id="search-heading" className="text-xl font-semibold">
        Find a room
      </h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="guest-house" className="font-medium">
            Guest house
          </label>
          <select
            id="guest-house"
            className={selectClass}
            value={guestHouseId}
            onChange={(e) => changeGuestHouse(e.target.value)}
            disabled={!guestHouses.data}
          >
            <option value="">{guestHouses.isLoading ? 'Loading guest houses…' : 'Select a guest house'}</option>
            {guestHouses.data?.map((house) => (
              <option key={house.id} value={house.id}>
                {house.name} ({house.temple})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="night" className="font-medium">
            Night
          </label>
          <select id="night" className={selectClass} value={date} onChange={(e) => changeNight(e.target.value)}>
            {nights.map((night, i) => (
              <option key={night} value={night}>
                {formatNight(night)}
                {i === 0 ? ' (tonight)' : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      {guestHouses.isError && (
        <div role="alert" className="rounded border border-red-300 bg-red-50 p-3 text-red-800">
          Couldn't load guest houses. {errorMessage(guestHouses.error)}{' '}
          <button type="button" className="font-medium underline" onClick={() => guestHouses.refetch()}>
            Retry
          </button>
        </div>
      )}
      {guestHouses.data?.length === 0 && <p>No guest houses are available right now.</p>}

      {!guestHouseId ? (
        <p className="text-gray-700">Choose a guest house to see its rooms.</p>
      ) : rooms.isError ? (
        <div role="alert" className="rounded border border-red-300 bg-red-50 p-3 text-red-800">
          Couldn't load rooms. {errorMessage(rooms.error)}{' '}
          <button type="button" className="font-medium underline" onClick={() => rooms.refetch()}>
            Retry
          </button>
        </div>
      ) : !roomList ? (
        <p role="status">Loading rooms…</p>
      ) : roomList.length === 0 ? (
        <p>No rooms are listed for this night.</p>
      ) : (
        <RoomList
          rooms={roomList}
          selectedRoomTypeId={selectedRoomTypeId}
          onSelect={selectRoomType}
          now={now}
        />
      )}

      {lastBooking && (
        <div role="status" className="rounded border border-green-300 bg-green-50 p-3 text-green-900">
          <p className="font-semibold">Booking confirmed. Booking ID {lastBooking.id}.</p>
          <p>
            {lastBooking.rooms} × {selectedRoom?.name ?? 'room'} at {houseName} for the night of{' '}
            {formatNight(lastBooking.date)}.
          </p>
        </div>
      )}

      {selectedRoom && canBookSelected && (
        <BookingForm key={selectedRoom.id} room={selectedRoom} onBooked={setLastBooking} />
      )}
    </section>
  )
}
