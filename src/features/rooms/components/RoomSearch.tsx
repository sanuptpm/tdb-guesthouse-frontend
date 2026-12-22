import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { upcomingNights } from '@/shared/lib/time'
import { Select } from '@/shared/ui/Select'
import { useT } from '@/shared/i18n'
import { errorMessage, formatNight } from '@/shared/lib/format'
import { useGetGuestHousesQuery } from '@/shared/api/baseApi'
import { GuestHouseInfoPanel } from '@/features/guest-house-info/components/GuestHouseInfoPanel'
import { Notices } from '@/features/guest-house-info/components/Notices'
import { BOOKING_WINDOW_NIGHTS } from '@/features/rooms/model/availability'
import { NightRooms } from './NightRooms'

export function RoomSearch() {
  const t = useT()
  const nights = useMemo(() => upcomingNights(BOOKING_WINDOW_NIGHTS), [])
  // The URL is the single source of truth for the selection, so it survives a
  // refresh and can be shared: /?house=sannidhanam&night=2026-12-27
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
  // the notice below explains it once the list arrives.
  const guestHouseId = houseIsUnknown ? '' : houseParam

  const guestHouseName = guestHouses.data?.find((h) => h.id === guestHouseId)?.name ?? ''

  /** Write the selection to the URL. This pushes a history entry, so Back returns to the previous one. */
  function select(house: string, night: string) {
    const next = new URLSearchParams()
    if (house) next.set('house', house)
    next.set('night', night)
    setSearchParams(next)
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <section aria-labelledby="search-heading" className="space-y-6">
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          <h2 id="search-heading" className="mb-4 text-xl font-bold text-maroon-800">
            {t('findRoom')}
          </h2>

          <div className="grid gap-4 sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <div>
              <label htmlFor="guest-house" className="text-sm font-semibold text-stone-700">
                {t('guestHouse')}
              </label>
              <Select
                id="guest-house"
                className="mt-1"
                value={guestHouseId}
                onChange={(e) => select(e.target.value, date)}
                disabled={!guestHouses.data}
              >
                <option value="">{guestHouses.isLoading ? t('loadingGuestHouses') : t('selectGuestHouse')}</option>
                {guestHouses.data?.map((house) => (
                  <option key={house.id} value={house.id}>
                    {house.name} ({house.temple})
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label htmlFor="night" className="text-sm font-semibold text-stone-700">
                {t('night')}
              </label>
              <Select id="night" className="mt-1" value={date} onChange={(e) => select(guestHouseId, e.target.value)}>
                {nights.map((night, i) => (
                  <option key={night} value={night}>
                    {formatNight(night, t('locale'))}
                    {i === 0 ? ` (${t('tonight')})` : ''}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        </div>

        {!nightIsValid && (
          <p role="status" className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-amber-900">
            {t('expiredNight', { otherNights: BOOKING_WINDOW_NIGHTS - 1 })}
          </p>
        )}
        {houseIsUnknown && (
          <p role="status" className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-amber-900">
            {t('unknownGuestHouse')}
          </p>
        )}

        {guestHouses.isError && (
          <div role="alert" className="rounded-xl border border-red-300 bg-red-50 p-3 text-red-800">
            {t('loadGuestHousesFailed')} {errorMessage(guestHouses.error, t)}{' '}
            <button type="button" className="font-medium underline" onClick={() => guestHouses.refetch()}>
              {t('retry')}
            </button>
          </div>
        )}
        {guestHouses.data?.length === 0 && <p>{t('noGuestHouses')}</p>}

        {guestHouseId ? (
          <NightRooms
            key={`${guestHouseId}|${date}`}
            guestHouseId={guestHouseId}
            guestHouseName={guestHouseName}
            date={date}
          />
        ) : (
          <p className="rounded-2xl border-2 border-dashed border-stone-300 p-8 text-center text-stone-600">
            {t('chooseGuestHouse')}
          </p>
        )}
      </section>

      {/* Published information: after the booking flow in reading and Tab order. */}
      <aside className="space-y-6">
        {guestHouseId && <GuestHouseInfoPanel guestHouseId={guestHouseId} guestHouseName={guestHouseName} />}
        <Notices guestHouseId={guestHouseId} />
      </aside>
    </div>
  )
}
