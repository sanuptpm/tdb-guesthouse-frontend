import { useState, type FormEvent } from 'react'
import { errorMessage } from '../../lib/format'
import { isValidPhone, normalizePhone } from '../../lib/validation'
import { useGetBookingsQuery } from '../../store/apiSlice'
import { BookingList } from './BookingList'

export function MyBookings() {
  const [phoneInput, setPhoneInput] = useState('')
  const [phoneError, setPhoneError] = useState<string | null>(null)
  // The normalised number last looked up. Kept in memory only, not in the URL, so a
  // devotee's phone number does not end up in browser history or shared links.
  const [phone, setPhone] = useState<string | null>(null)

  const bookings = useGetBookingsQuery(phone ?? '', { skip: phone === null })

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!isValidPhone(phoneInput)) {
      setPhoneError('Enter a valid 10-digit Indian mobile number.')
      return
    }
    setPhoneError(null)
    setPhone(normalizePhone(phoneInput))
  }

  return (
    <section aria-labelledby="my-bookings-heading" className="space-y-4">
      <h2 id="my-bookings-heading" className="text-xl font-semibold">
        My bookings
      </h2>

      <form onSubmit={handleSubmit} noValidate className="flex flex-wrap items-end gap-3">
        <div className="grow">
          <label htmlFor="lookup-phone" className="font-medium">
            Phone number
          </label>
          <span id="lookup-phone-hint" className="block text-sm text-gray-700">
            The number you booked with
          </span>
          <input
            id="lookup-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={phoneInput}
            onChange={(e) => setPhoneInput(e.target.value)}
            aria-invalid={phoneError !== null}
            aria-describedby={phoneError ? 'lookup-phone-hint lookup-phone-error' : 'lookup-phone-hint'}
            className="mt-1 block w-full rounded border border-gray-400 p-2 aria-[invalid=true]:border-red-600"
          />
          {phoneError && (
            <span id="lookup-phone-error" className="mt-1 block text-sm text-red-700">
              {phoneError}
            </span>
          )}
        </div>
        <button type="submit" className="rounded bg-orange-700 px-4 py-2 font-semibold text-white hover:bg-orange-800">
          Show bookings
        </button>
      </form>

      {phone === null ? null : bookings.isError ? (
        <div role="alert" className="rounded border border-red-300 bg-red-50 p-3 text-red-800">
          Couldn't load your bookings. {errorMessage(bookings.error)}{' '}
          <button type="button" className="font-medium underline" onClick={() => bookings.refetch()}>
            Retry
          </button>
        </div>
      ) : !bookings.currentData ? (
        <p role="status">Loading bookings…</p>
      ) : bookings.currentData.length === 0 ? (
        <p>No bookings found for this phone number.</p>
      ) : (
        <BookingList bookings={bookings.currentData} phone={phone} />
      )}
    </section>
  )
}
