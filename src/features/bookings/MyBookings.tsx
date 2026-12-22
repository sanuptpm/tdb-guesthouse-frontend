import { useState, type FormEvent } from 'react'
import { useT } from '../../i18n'
import { errorMessage } from '../../lib/format'
import { isValidPhone, normalizePhone } from '../../lib/validation'
import { useGetBookingsQuery } from '../../store/apiSlice'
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
    <section aria-labelledby="my-bookings-heading" className="space-y-4">
      <h2 id="my-bookings-heading" className="text-xl font-semibold">
        {t.myBookings}
      </h2>

      <form onSubmit={handleSubmit} noValidate className="flex flex-wrap items-end gap-3">
        <div className="grow">
          <label htmlFor="lookup-phone" className="font-medium">
            {t.phone}
          </label>
          <span id="lookup-phone-hint" className="block text-sm text-gray-700">
            {t.lookupPhoneHint}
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
            className="mt-1 block w-full rounded border border-gray-400 p-2 aria-[invalid=true]:border-red-600"
          />
          {phoneInvalid && (
            <span id="lookup-phone-error" className="mt-1 block text-sm text-red-700">
              {t.phoneInvalid}
            </span>
          )}
        </div>
        <button type="submit" className="rounded bg-orange-700 px-4 py-2 font-semibold text-white hover:bg-orange-800">
          {t.showBookings}
        </button>
      </form>

      {phone === null ? null : bookings.isError ? (
        <div role="alert" className="rounded border border-red-300 bg-red-50 p-3 text-red-800">
          {t.loadBookingsFailed} {errorMessage(bookings.error, t)}{' '}
          <button type="button" className="font-medium underline" onClick={() => bookings.refetch()}>
            {t.retry}
          </button>
        </div>
      ) : !bookings.currentData ? (
        <p role="status">{t.loadingBookings}</p>
      ) : bookings.currentData.length === 0 ? (
        <p>{t.noBookings}</p>
      ) : (
        <BookingList bookings={bookings.currentData} phone={phone} />
      )}
    </section>
  )
}
