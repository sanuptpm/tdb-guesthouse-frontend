import { useState, type FormEvent } from 'react'
import { useT } from '@/shared/i18n'
import { errorMessage } from '@/shared/lib/format'
import { isValidPhone, normalizePhone } from '@/shared/lib/validation'
import { useGetBookingsQuery } from '@/shared/api/baseApi'
import { BookingList } from './BookingList'

export function MyBookings() {
  const t = useT()
  const [phoneInput, setPhoneInput] = useState('')
  const [phoneInvalid, setPhoneInvalid] = useState(false)
  // The normalised number last looked up. Kept in memory only, not in the URL, so a
  // devotee's phone number does not end up in browser history or shared links.
  const [phone, setPhone] = useState<string | null>(null)

  const bookings = useGetBookingsQuery(phone ?? '', { skip: phone === null })

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!isValidPhone(phoneInput)) {
      setPhoneInvalid(true)
      document.getElementById('lookup-phone')?.focus()
      return
    }
    setPhoneInvalid(false)
    setPhone(normalizePhone(phoneInput))
  }

  return (
    <section aria-labelledby="my-bookings-heading" className="space-y-6">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-wrap items-end gap-3 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
      >
        <h2 id="my-bookings-heading" className="w-full text-xl font-bold text-maroon-800">
          {t('myBookings')}
        </h2>
        <div className="grow">
          <label htmlFor="lookup-phone" className="text-sm font-semibold text-stone-700">
            {t('phone')}
          </label>
          <span id="lookup-phone-hint" className="block text-xs text-stone-600">
            {t('lookupPhoneHint')}
          </span>
          <input
            id="lookup-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={phoneInput}
            onChange={(e) => setPhoneInput(e.target.value)}
            aria-invalid={phoneInvalid}
            aria-describedby={phoneInvalid ? 'lookup-phone-hint lookup-phone-error' : 'lookup-phone-hint'}
            className="mt-1 block w-full rounded-lg border border-stone-300 px-3 py-2.5 shadow-sm hover:border-maroon-700 aria-[invalid=true]:border-red-600 aria-[invalid=true]:bg-red-50"
          />
          {phoneInvalid && (
            <span id="lookup-phone-error" className="mt-1 block text-sm text-red-700">
              {t('phoneInvalid')}
            </span>
          )}
        </div>
        <button
          type="submit"
          className="rounded-lg bg-maroon-700 px-6 py-2.5 font-semibold text-white shadow hover:bg-maroon-800"
        >
          {t('showBookings')}
        </button>
      </form>

      {phone === null ? null : bookings.isError ? (
        <div role="alert" className="rounded-xl border border-red-300 bg-red-50 p-3 text-red-800">
          {t('loadBookingsFailed')} {errorMessage(bookings.error, t)}{' '}
          <button type="button" className="font-medium underline" onClick={() => bookings.refetch()}>
            {t('retry')}
          </button>
        </div>
      ) : !bookings.currentData ? (
        <p role="status" className="flex items-center gap-2 text-stone-600">
          <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-maroon-700 border-t-transparent" />
          {t('loadingBookings')}
        </p>
      ) : bookings.currentData.length === 0 ? (
        <p className="rounded-2xl border-2 border-dashed border-stone-300 p-8 text-center text-stone-600">{t('noBookings')}</p>
      ) : (
        <BookingList bookings={bookings.currentData} phone={phone} />
      )}
    </section>
  )
}
