import { useLocalized, useT } from '@/shared/i18n'
import { errorMessage, formatNight } from '@/shared/lib/format'
import type { GuestHouse } from '@/api'
import { useState } from 'react'
import { useFocusAfterPageChange } from '@/shared/lib/useFocusAfterPageChange'
import { useShownPage } from '@/shared/lib/useShownPage'
import { Pagination } from '@/shared/ui/Pagination'
import { LoadingPlaceholder } from '@/shared/ui/Skeleton'
import { NoticesSkeleton } from './InfoSkeletons'
import { NOTICES_PAGE_SIZE, useGetAnnouncementsQuery } from '../api'

interface NoticesProps {
  /** The selected guest house ('' for none): the server lists its notices first. */
  guestHouseId: string
  /** For showing which guest house a notice is about. */
  guestHouses: GuestHouse[] | undefined
}

/** Notices published by the board. Read-only: a failure here never blocks booking. */
export function Notices({ guestHouseId, guestHouses }: NoticesProps) {
  const t = useT()
  const localized = useLocalized()
  // The page resets when the guest house changes: BookRoomPage renders this with key={guestHouseId}.
  const [page, setPage] = useState(1)
  const notices = useGetAnnouncementsQuery({ guestHouseId: guestHouseId || null, page, pageSize: NOTICES_PAGE_SIZE })
  // While the next page loads, the current one stays (dimmed): no collapse and blink.
  const { shown, changingPage } = useShownPage(notices)
  const { ref: summaryRef, pageChanged } = useFocusAfterPageChange<HTMLParagraphElement>(shown)
  const houseName = (id: string | null) =>
    id === null ? t('noticeForAll') : (guestHouses?.find((h) => h.id === id)?.name ?? '')

  return (
    <section aria-labelledby="notices-heading" className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
      <h2 id="notices-heading" className="mb-3 flex items-center gap-2 text-lg font-bold text-maroon-800">
        <svg aria-hidden="true" viewBox="0 0 20 20" className="h-5 w-5 fill-saffron-600">
          <path d="M10 2a6 6 0 0 0-6 6v3.6l-1.7 2.6A1 1 0 0 0 3.1 16h13.8a1 1 0 0 0 .8-1.8L16 11.6V8a6 6 0 0 0-6-6zm0 18a3 3 0 0 0 2.8-2H7.2A3 3 0 0 0 10 20z" />
        </svg>
        {t('notices')}
      </h2>

      {notices.isError ? (
        // Not an alert: the devotee didn't ask for this, so it shouldn't interrupt them.
        <p className="text-sm text-red-800">
          {t('loadNoticesFailed')} {errorMessage(notices.error, t)}{' '}
          <button type="button" className="font-medium underline" onClick={() => notices.refetch()}>
            {t('retry')}
            <span className="sr-only">: {t('notices')}</span>
          </button>
        </p>
      ) : !shown ? (
        // Loads quietly (not announced): the devotee didn't ask for notices.
        <LoadingPlaceholder label={t('loadingNotices')} announce={false}>
          <NoticesSkeleton />
        </LoadingPlaceholder>
      ) : shown.total === 0 ? (
        <p className="text-sm text-stone-600">{t('noNotices')}</p>
      ) : (
        <div aria-busy={changingPage} className={`space-y-3 transition-opacity ${changingPage ? 'opacity-60' : ''}`}>
          <p ref={summaryRef} tabIndex={-1} className="text-xs font-medium text-stone-600">
            {t('showingRange', {
              from: (shown.page - 1) * shown.pageSize + 1,
              to: (shown.page - 1) * shown.pageSize + shown.items.length,
              total: shown.total,
            })}
          </p>
          <ul className="space-y-3">
            {shown.items.map((notice) => {
              const important = notice.priority === 'important'
              return (
                <li key={notice.id}>
                  <article
                    aria-labelledby={`notice-${notice.id}`}
                    className={`rounded-xl border-l-4 p-3 ${
                      important ? 'border-saffron-600 bg-amber-50' : 'border-stone-300 bg-stone-50'
                    }`}
                  >
                    {important && (
                      <span className="mb-1 inline-block rounded-full bg-saffron-600 px-2 py-0.5 text-xs font-semibold text-white">
                        {t('noticeImportant')}
                      </span>
                    )}
                    <h3 id={`notice-${notice.id}`} className="font-semibold">
                      {localized(notice.title)}
                    </h3>
                    <p className="mt-1 text-sm">{localized(notice.body)}</p>
                    <p className="mt-2 text-xs text-stone-600">
                      {houseName(notice.guestHouseId)} ·{' '}
                      {t('publishedOn', { date: formatNight(notice.publishedOn, t('locale')) })}
                    </p>
                  </article>
                </li>
              )
            })}
          </ul>
          <Pagination
            page={changingPage ? page : shown.page}
            pageCount={Math.ceil(shown.total / shown.pageSize)}
            label={t('noticePages')}
            onPageChange={(next) => {
              pageChanged()
              setPage(next)
            }}
          />
        </div>
      )}
    </section>
  )
}
