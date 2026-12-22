import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { upcomingNights } from '../../api/time'
import { Select } from '../../components/Select'
import { errorMessage, formatNight } from '../../lib/format'
import { useGetGuestHousesQuery } from '../../store/apiSlice'
import { BOOKING_WINDOW_NIGHTS } from './availability'
import { NightRooms } from './NightRooms'

export function RoomSearch() {
  const nights = useMemo(() => upcomingNights(BOOKING_WINDOW_NIGHTS), [])
  // The URL is the single source of truth for the selection, so it survives a
  // refresh and can be shared: /?house=sannidhanam&night=2026-12-27
  const [searchParams, setSearchParams] = useSearchParams()
  const guestHouseId = searchParams.get('house') ?? ''
  const date = searchParams.get('night') ?? nights[0]

  const guestHouses = useGetGuestHousesQuery()
  const guestHouseName = guestHouses.data?.find((h) => h.id === guestHouseId)?.name ?? ''

  /** Write the selection to the URL. This pushes a history entry, so Back returns to the previous one. */
  function select(house: string, night: string) {
    const next = new URLSearchParams()
    if (house) next.set('house', house)
    next.set('night', night)
    setSearchParams(next)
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
          <Select
            id="guest-house"
            value={guestHouseId}
            onChange={(e) => select(e.target.value, date)}
            disabled={!guestHouses.data}
          >
            <option value="">{guestHouses.isLoading ? 'Loading guest houses…' : 'Select a guest house'}</option>
            {guestHouses.data?.map((house) => (
              <option key={house.id} value={house.id}>
                {house.name} ({house.temple})
              </option>
            ))}
          </Select>
        </div>

        <div>
          <label htmlFor="night" className="font-medium">
            Night
          </label>
          <Select id="night" value={date} onChange={(e) => select(guestHouseId, e.target.value)}>
            {nights.map((night, i) => (
              <option key={night} value={night}>
                {formatNight(night)}
                {i === 0 ? ' (tonight)' : ''}
              </option>
            ))}
          </Select>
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

      {guestHouseId ? (
        <NightRooms
          key={`${guestHouseId}|${date}`}
          guestHouseId={guestHouseId}
          guestHouseName={guestHouseName}
          date={date}
        />
      ) : (
        <p className="text-gray-700">Choose a guest house to see its rooms.</p>
      )}
    </section>
  )
}
