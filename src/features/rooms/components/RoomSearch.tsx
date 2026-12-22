import { useT } from '@/shared/i18n'
import { errorMessage, formatNight } from '@/shared/lib/format'
import { Select } from '@/shared/ui/Select'
import { BOOKING_WINDOW_NIGHTS } from '../model/availability'
import { useRoomSelection } from '../model/useRoomSelection'
import { NightRooms } from './NightRooms'
import { ShareOnWhatsApp } from './ShareOnWhatsApp'

export function RoomSearch() {
  const t = useT()
  const { nights, guestHouses, date, nightIsValid, guestHouseId, guestHouseName, houseIsUnknown, select } =
    useRoomSelection()

  return (
    <section aria-labelledby="search-heading" className="space-y-6">
      <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 id="search-heading" className="text-xl font-bold text-maroon-800">
            {t('findRoom')}
          </h2>
          {guestHouseName && (
            <ShareOnWhatsApp guestHouseId={guestHouseId} guestHouseName={guestHouseName} date={date} />
          )}
        </div>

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
  )
}
