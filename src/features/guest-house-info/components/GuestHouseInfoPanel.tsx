import { useLocalized, useT } from '@/shared/i18n'
import { errorMessage, formatClockTime } from '@/shared/lib/format'
import { LoadingPlaceholder } from '@/shared/ui/Skeleton'
import { useGetGuestHouseInfoQuery } from '../api'
import { GuestHouseInfoSkeleton } from './InfoSkeletons'

interface GuestHouseInfoPanelProps {
  guestHouseId: string
  guestHouseName: string
}

/** Temple details, darshan timings, dress code and house rules for a guest house. */
export function GuestHouseInfoPanel({ guestHouseId, guestHouseName }: GuestHouseInfoPanelProps) {
  const t = useT()
  const localized = useLocalized()
  const info = useGetGuestHouseInfoQuery(guestHouseId)
  // Only the current guest house's info, never the previous one's while loading.
  const data = info.currentData

  return (
    <section
      aria-labelledby="guest-house-info-heading"
      className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm"
    >
      <div className="bg-gradient-to-br from-maroon-800 to-saffron-600 px-5 py-4 text-white">
        <h2 id="guest-house-info-heading" className="text-lg font-bold">
          {t('aboutGuestHouse', { guestHouse: guestHouseName })}
        </h2>
        {data && <p className="mt-1 text-sm font-medium text-white">{localized(data.templeName)}</p>}
      </div>

      <div className="p-5">
        {info.isError ? (
          // Not an alert: supplementary content failing shouldn't interrupt booking.
          <p className="text-sm text-red-800">
            {t('loadInfoFailed')} {errorMessage(info.error, t)}{' '}
            <button type="button" className="font-medium underline" onClick={() => info.refetch()}>
              {t('retry')}
              <span className="sr-only">: {t('aboutGuestHouse', { guestHouse: guestHouseName })}</span>
            </button>
          </p>
        ) : !data ? (
          <LoadingPlaceholder label={t('loadingInfo')} announce={false}>
            <GuestHouseInfoSkeleton />
          </LoadingPlaceholder>
        ) : (
          <div className="space-y-4 text-sm">
            <p>{localized(data.about)}</p>

            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
              <dt className="text-stone-600">{t('distanceToTemple')}</dt>
              <dd className="font-medium">{data.distanceToTemple}</dd>
            </dl>

            <div>
              <h3 className="mb-1 font-semibold text-maroon-800">{t('darshanTimings')}</h3>
              <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
                {data.darshanTimings.map((session) => (
                  <div key={session.opens} className="contents">
                    <dt className="text-stone-600">{localized(session.label)}</dt>
                    <dd className="font-medium">
                      {t('timeRange', {
                        opens: formatClockTime(session.opens, t('locale')),
                        closes: formatClockTime(session.closes, t('locale')),
                      })}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div>
              <h3 className="mb-1 font-semibold text-maroon-800">{t('dressCode')}</h3>
              <p>{localized(data.dressCode)}</p>
            </div>

            <details className="rounded-lg border border-stone-200 p-3">
              <summary className="cursor-pointer font-semibold text-maroon-800">{t('houseRules')}</summary>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                {data.houseRules.map((rule) => (
                  <li key={rule.en}>{localized(rule)}</li>
                ))}
              </ul>
            </details>
          </div>
        )}
      </div>
    </section>
  )
}
