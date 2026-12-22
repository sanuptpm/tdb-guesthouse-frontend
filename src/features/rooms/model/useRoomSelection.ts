import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { upcomingNights } from '@/shared/lib/time'
import { useGetGuestHousesQuery } from '../api'
import { BOOKING_WINDOW_NIGHTS } from './availability'

/**
 * The guest house and night the devotee picked. The URL is the single source of
 * truth for the selection, so it survives a refresh and can be shared:
 * /?house=sannidhanam&night=2026-12-27. Any component on the page can read it.
 */
export function useRoomSelection() {
  const nights = useMemo(() => upcomingNights(BOOKING_WINDOW_NIGHTS), [])
  const [searchParams, setSearchParams] = useSearchParams()
  const guestHouses = useGetGuestHousesQuery()

  // Shared links can be stale or hand-edited. Fall back to safe values instead of
  // failing, and tell the devotee. The URL is left as is until they choose again,
  // so no extra history entry is created.
  const nightParam = searchParams.get('night')
  const nightIsValid = nightParam === null || nights.includes(nightParam)
  const date = nightParam !== null && nightIsValid ? nightParam : nights[0]

  const houseParam = searchParams.get('house') ?? ''
  const houseIsUnknown =
    houseParam !== '' &&
    guestHouses.data !== undefined &&
    !guestHouses.data.some((h) => h.id === houseParam)
  // While guest houses are still loading, trust the link so rooms load in parallel.
  // If the house turns out not to exist, NightRooms hides its NOT_FOUND error and
  // RoomSearch explains it once the list arrives.
  const guestHouseId = houseIsUnknown ? '' : houseParam

  const guestHouseName = guestHouses.data?.find((h) => h.id === guestHouseId)?.name ?? ''

  /** Write the selection to the URL. This pushes a history entry, so Back returns to the previous one. */
  function select(house: string, night: string) {
    const next = new URLSearchParams()
    if (house) next.set('house', house)
    next.set('night', night)
    setSearchParams(next)
  }

  return { nights, guestHouses, date, nightIsValid, guestHouseId, guestHouseName, houseIsUnknown, select }
}
