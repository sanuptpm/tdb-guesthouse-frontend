import { useState, type FormEvent } from 'react'
import { useT } from '@/shared/i18n'
import { LoadingPlaceholder } from '@/shared/ui/Skeleton'
import { errorMessage } from '@/shared/lib/format'
import { isValidPhone, normalizePhone } from '@/shared/lib/validation'
import { useFocusAfterPageChange } from '@/shared/lib/useFocusAfterPageChange'
import { useShownPage } from '@/shared/lib/useShownPage'
import { Pagination } from '@/shared/ui/Pagination'
import { BOOKINGS_PAGE_SIZE, useGetBookingsQuery } from '../api'
import { BookingList } from './BookingList'
import { BookingListSkeleton } from './BookingListSkeleton'

export function MyBookings() {
  const t = useT()
  const [phoneInput, setPhoneInput] = useState('')
  const [phoneInvalid, setPhoneInvalid] = useState(false)
  // The normalised number last looked up. Kept in memory only, not in the URL, so a
  // devotee's phone number does not end up in browser history or shared links.
  const [phone, setPhone] = useState<string | null>(null)

  // Counts lookups: each one renders fresh results (page 1, nothing from the last lookup).
  const [lookup, setLookup] = useState(0)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!isValidPhone(phoneInput)) {
      setPhoneInvalid(true)
      document.getElementById('lookup-phone')?.focus()
      return
    }
    setPhoneInvalid(false)
    setPhone(normalizePhone(phoneInput))
    setLookup((n) => n + 1)
  }

  return (
    <section aria-labelledby="my-bookings-heading" className="space-y-6">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-3 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
      >
        <h2 id="my-bookings-heading" className="text-xl font-bold text-maroon-800">
          {t('myBookings')}
        </h2>
        <div>
          <label htmlFor="lookup-phone" className="text-sm font-semibold text-stone-700">
            {t('phone')}
          </label>
          <span id="lookup-phone-hint" className="block text-xs text-stone-600">
            {t('lookupPhoneHint')}
          </span>
          {/* Input and button share a row of their own, with the error below it,
              so the button stays level with the input when the error appears. */}
          <div className="mt-1 flex flex-col gap-3 sm:flex-row">
            <input
              id="lookup-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder={t('phonePlaceholder')}
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              aria-invalid={phoneInvalid}
              aria-describedby={phoneInvalid ? 'lookup-phone-hint lookup-phone-error' : 'lookup-phone-hint'}
              className="block w-full min-w-0 flex-1 rounded-lg border border-stone-300 px-3 py-2.5 shadow-sm placeholder:text-stone-500 hover:border-maroon-700 aria-[invalid=true]:border-red-600 aria-[invalid=true]:bg-red-50"
            />
            <button
              type="submit"
              className="shrink-0 rounded-lg bg-maroon-700 px-6 py-2.5 font-semibold text-white shadow hover:bg-maroon-800"
            >
              {t('showBookings')}
            </button>
          </div>
          {phoneInvalid && (
            <span id="lookup-phone-error" className="mt-1 block text-sm text-red-700">
              {t('phoneInvalid')}
            </span>
          )}
        </div>
      </form>

      {phone !== null && <BookingResults key={lookup} phone={phone} />}
    </section>
  )
}

/**
 * One lookup's bookings, a page at a time. Keyed per lookup by MyBookings, so a
 * new lookup never shows the previous one's bookings, while a page change keeps
 * the current page on screen until the next one arrives.
 */
function BookingResults({ phone }: { phone: string }) {
  const t = useT()
  const [page, setPage] = useState(1)
  const listArgs = { phone, page, pageSize: BOOKINGS_PAGE_SIZE }
  const bookings = useGetBookingsQuery(listArgs)
  const { shown, changingPage } = useShownPage(bookings)
  const { ref: summaryRef, pageChanged } = useFocusAfterPageChange<HTMLParagraphElement>(shown)

  if (bookings.isError) {
    return (
      <div role="alert" className="rounded-xl border border-red-300 bg-red-50 p-3 text-red-800">
        {t('loadBookingsFailed')} {errorMessage(bookings.error, t)}{' '}
        <button type="button" className="font-medium underline" onClick={() => bookings.refetch()}>
          {t('retry')}
        </button>
      </div>
    )
  }
  if (!shown) {
    return (
      <LoadingPlaceholder label={t('loadingBookings')}>
        <BookingListSkeleton />
      </LoadingPlaceholder>
    )
  }
  if (shown.total === 0) {
    return (
      <p className="rounded-2xl border-2 border-dashed border-stone-300 p-8 text-center text-stone-600">
        {t('noBookings')}
      </p>
    )
  }
  return (
    <div aria-busy={changingPage} className={`space-y-4 transition-opacity ${changingPage ? 'opacity-60' : ''}`}>
      <p ref={summaryRef} tabIndex={-1} className="text-sm font-medium text-stone-700">
        {t('showingRange', {
          from: (shown.page - 1) * shown.pageSize + 1,
          to: (shown.page - 1) * shown.pageSize + shown.items.length,
          total: shown.total,
        })}
      </p>
      {/* The page actually shown (a page past the end shows as the last page), so a
          cancel patches the cached copy that is on screen. */}
      <BookingList bookings={shown.items} listArgs={{ ...listArgs, page: shown.page }} />
      <Pagination
        page={changingPage ? page : shown.page}
        pageCount={Math.ceil(shown.total / shown.pageSize)}
        label={t('bookingPages')}
        onPageChange={(next) => {
          pageChanged()
          setPage(next)
        }}
      />
    </div>
  )
}
