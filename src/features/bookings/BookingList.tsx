import { useState } from 'react'
import type { BookingSummary } from '../../api'
import { isCheckInPassed } from '../../api/time'
import { errorMessage, formatCheckInTime, formatNight } from '../../lib/format'
import { useNow } from '../../lib/useNow'
import { useCancelBookingMutation } from '../../store/apiSlice'

interface BookingListProps {
  bookings: BookingSummary[]
  /** The normalised phone the list was loaded for (its cache key). */
  phone: string
}

export function BookingList({ bookings, phone }: BookingListProps) {
  const now = useNow()
  return (
    <ul className="space-y-3">
      {bookings.map((booking) => (
        <li key={booking.id}>
          <BookingItem booking={booking} phone={phone} now={now} />
        </li>
      ))}
    </ul>
  )
}

function BookingItem({ booking, phone, now }: { booking: BookingSummary; phone: string; now: Date }) {
  const [confirming, setConfirming] = useState(false)
  const [cancelError, setCancelError] = useState<string | null>(null)
  const [cancelBooking] = useCancelBookingMutation()
  const headingId = `booking-${booking.id}`
  const checkInPassed = isCheckInPassed(booking.date, booking.checkInTime, now)

  async function confirmCancel() {
    setConfirming(false)
    setCancelError(null)
    try {
      // The list shows "Cancelled" straight away (optimistic update in apiSlice).
      await cancelBooking({ bookingId: booking.id, phone }).unwrap()
    } catch (error) {
      // The update has been rolled back; say so, so nobody believes it was cancelled.
      setCancelError(`Couldn't cancel this booking. It is still confirmed. ${errorMessage(error)}`)
    }
  }

  return (
    <article aria-labelledby={headingId} className="rounded border border-gray-300 bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 id={headingId} className="font-semibold">
          {booking.guestHouseName}
        </h3>
        <StatusBadge status={booking.status} />
      </div>

      <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
        <dt className="text-gray-700">Night</dt>
        <dd>{formatNight(booking.date)}</dd>
        <dt className="text-gray-700">Check-in</dt>
        <dd>{formatCheckInTime(booking.date, booking.checkInTime)}</dd>
        <dt className="text-gray-700">Room type</dt>
        <dd>{booking.roomTypeName}</dd>
        <dt className="text-gray-700">Rooms</dt>
        <dd>{booking.rooms}</dd>
        <dt className="text-gray-700">Booking ID</dt>
        <dd>{booking.id}</dd>
      </dl>

      {cancelError && (
        <p role="alert" className="mt-3 rounded border border-red-300 bg-red-50 p-2 text-sm text-red-800">
          {cancelError}
        </p>
      )}

      {booking.status === 'confirmed' && checkInPassed && (
        <p className="mt-3 text-sm font-medium text-gray-800">
          Can't be cancelled: check-in time ({formatCheckInTime(booking.date, booking.checkInTime)},{' '}
          {formatNight(booking.date)}) has passed.
        </p>
      )}

      {booking.status === 'confirmed' && !checkInPassed && (
        <div className="mt-3">
          {confirming ? (
            <div role="group" aria-label="Confirm cancellation" className="flex flex-wrap items-center gap-2">
              <span className="font-medium">Cancel this booking?</span>
              <button
                type="button"
                onClick={confirmCancel}
                className="rounded bg-red-700 px-3 py-1 font-semibold text-white hover:bg-red-800"
              >
                Yes, cancel
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className="rounded border border-gray-400 px-3 py-1 font-medium hover:bg-gray-100"
              >
                No, keep it
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="rounded border border-red-700 px-3 py-1 font-medium text-red-800 hover:bg-red-50"
            >
              Cancel booking
            </button>
          )}
        </div>
      )}
    </article>
  )
}

function StatusBadge({ status }: { status: BookingSummary['status'] }) {
  return status === 'confirmed' ? (
    <span className="rounded bg-green-100 px-2 py-0.5 text-sm font-medium text-green-900">Confirmed</span>
  ) : (
    <span className="rounded bg-gray-200 px-2 py-0.5 text-sm font-medium text-gray-800">Cancelled</span>
  )
}
