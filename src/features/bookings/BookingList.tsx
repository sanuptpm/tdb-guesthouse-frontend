import { useEffect, useRef, useState } from 'react'
import type { BookingSummary } from '../../api'
import { isCheckInPassed } from '../../api/time'
import { useT } from '../../i18n'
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
  const t = useT()
  const [confirming, setConfirming] = useState(false)
  // The error itself, not its text, so the message follows a language switch.
  const [cancelError, setCancelError] = useState<{ error: unknown } | null>(null)
  const [cancelBooking] = useCancelBookingMutation()
  const headingId = `booking-${booking.id}`
  const checkInPassed = isCheckInPassed(booking.date, booking.checkInTime, now)
  const night = formatNight(booking.date, t.locale)
  const checkInTime = formatCheckInTime(booking.date, booking.checkInTime, t.locale)

  // The button a keyboard user pressed disappears after each step, so focus is moved
  // on purpose (after the re-render) instead of falling back to the top of the page.
  const headingRef = useRef<HTMLHeadingElement>(null)
  const cancelButtonRef = useRef<HTMLButtonElement>(null)
  const keepButtonRef = useRef<HTMLButtonElement>(null)
  const pendingFocus = useRef<'heading' | 'cancel' | 'keep' | null>(null)
  useEffect(() => {
    const target = pendingFocus.current
    pendingFocus.current = null
    if (target === 'heading') headingRef.current?.focus()
    else if (target === 'cancel') cancelButtonRef.current?.focus()
    else if (target === 'keep') keepButtonRef.current?.focus()
  })

  function askToConfirm() {
    pendingFocus.current = 'keep' // the safe choice, so a quick double Enter can't cancel
    setConfirming(true)
  }

  function keepBooking() {
    pendingFocus.current = 'cancel'
    setConfirming(false)
  }

  async function confirmCancel() {
    pendingFocus.current = 'heading' // stay on this booking; its new status is announced
    setConfirming(false)
    setCancelError(null)
    try {
      // The list shows "Cancelled" straight away (optimistic update in apiSlice).
      await cancelBooking({ bookingId: booking.id, phone }).unwrap()
    } catch (error) {
      // The update has been rolled back; say so, so nobody believes it was cancelled.
      setCancelError({ error })
    }
  }

  return (
    <article aria-labelledby={headingId} className="rounded border border-gray-300 bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 id={headingId} ref={headingRef} tabIndex={-1} className="font-semibold">
          {booking.guestHouseName}
        </h3>
        {/* A live region: screen readers announce "Cancelled", and "Confirmed" after a rollback. */}
        <span role="status">
          <span className="sr-only">{t.status} </span>
          <StatusBadge status={booking.status} />
        </span>
      </div>

      <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
        <dt className="text-gray-700">{t.night}</dt>
        <dd>{night}</dd>
        <dt className="text-gray-700">{t.checkIn}</dt>
        <dd>{checkInTime}</dd>
        <dt className="text-gray-700">{t.roomType}</dt>
        <dd>{booking.roomTypeName}</dd>
        <dt className="text-gray-700">{t.roomsBooked}</dt>
        <dd>{booking.rooms}</dd>
        <dt className="text-gray-700">{t.bookingId}</dt>
        <dd>{booking.id}</dd>
      </dl>

      {cancelError && (
        <p role="alert" className="mt-3 rounded border border-red-300 bg-red-50 p-2 text-sm text-red-800">
          {t.cancelFailed} {errorMessage(cancelError.error, t)}
        </p>
      )}

      {booking.status === 'confirmed' && checkInPassed && (
        <p className="mt-3 text-sm font-medium text-gray-800">
          {t.cannotCancel(checkInTime, night)}
        </p>
      )}

      {booking.status === 'confirmed' && !checkInPassed && (
        <div className="mt-3">
          {confirming ? (
            <div role="group" aria-label={t.confirmCancellation} className="flex flex-wrap items-center gap-2">
              <span className="font-medium">{t.cancelQuestion}</span>
              <button
                type="button"
                onClick={confirmCancel}
                className="rounded bg-red-700 px-3 py-1 font-semibold text-white hover:bg-red-800"
              >
                {t.yesCancel}
              </button>
              <button
                ref={keepButtonRef}
                type="button"
                onClick={keepBooking}
                className="rounded border border-gray-400 px-3 py-1 font-medium hover:bg-gray-100"
              >
                {t.noKeep}
              </button>
            </div>
          ) : (
            <button
              ref={cancelButtonRef}
              type="button"
              onClick={askToConfirm}
              className="rounded border border-red-700 px-3 py-1 font-medium text-red-800 hover:bg-red-50"
            >
              {t.cancelBooking}
            </button>
          )}
        </div>
      )}
    </article>
  )
}

function StatusBadge({ status }: { status: BookingSummary['status'] }) {
  const t = useT()
  return status === 'confirmed' ? (
    <span className="rounded bg-green-100 px-2 py-0.5 text-sm font-medium text-green-900">{t.confirmed}</span>
  ) : (
    <span className="rounded bg-gray-200 px-2 py-0.5 text-sm font-medium text-gray-800">{t.cancelled}</span>
  )
}
