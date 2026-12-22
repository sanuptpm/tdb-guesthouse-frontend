import { useEffect, useRef, useState } from 'react'
import type { BookingSummary } from '@/api'
import { isCheckInPassed } from '@/shared/lib/time'
import { useT } from '@/shared/i18n'
import { errorMessage, formatCheckInTime, formatNight } from '@/shared/lib/format'
import { useNow } from '@/shared/lib/useNow'
import { useCancelBookingMutation, type BookingsArgs } from '../api'

interface BookingListProps {
  bookings: BookingSummary[]
  /** The page the list was loaded with (its cache key), for the optimistic cancel. */
  listArgs: BookingsArgs
}

export function BookingList({ bookings, listArgs }: BookingListProps) {
  const now = useNow()
  return (
    <ul className="space-y-3">
      {bookings.map((booking) => (
        <li key={booking.id}>
          <BookingItem booking={booking} listArgs={listArgs} now={now} />
        </li>
      ))}
    </ul>
  )
}

function BookingItem({ booking, listArgs, now }: { booking: BookingSummary; listArgs: BookingsArgs; now: Date }) {
  const t = useT()
  const [confirming, setConfirming] = useState(false)
  // The error itself, not its text, so the message follows a language switch.
  const [cancelError, setCancelError] = useState<{ error: unknown } | null>(null)
  const [cancelBooking] = useCancelBookingMutation()
  const headingId = `booking-${booking.id}`
  const checkInPassed = isCheckInPassed(booking.date, booking.checkInTime, now)
  const night = formatNight(booking.date, t('locale'))
  const checkInTime = formatCheckInTime(booking.date, booking.checkInTime, t('locale'))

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
      await cancelBooking({ bookingId: booking.id, listArgs }).unwrap()
    } catch (error) {
      // The update has been rolled back; say so, so nobody believes it was cancelled.
      setCancelError({ error })
    }
  }

  return (
    <article
      // Named by guest house and night, so several bookings at one guest house can be told apart.
      aria-labelledby={`${headingId} ${headingId}-night`}
      className={`rounded-2xl border border-l-4 border-stone-200 bg-white p-5 shadow-sm ${
        booking.status === 'confirmed' ? 'border-l-green-600' : 'border-l-stone-400 bg-stone-50'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 id={headingId} ref={headingRef} tabIndex={-1} className="text-lg font-bold text-maroon-800">
          {booking.guestHouseName}
        </h3>
        {/* A live region: screen readers announce "Cancelled", and "Confirmed" after a rollback. */}
        <span role="status">
          <span className="sr-only">{t('status')} </span>
          <StatusBadge status={booking.status} />
        </span>
      </div>

      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 text-sm sm:grid-cols-[auto_1fr_auto_1fr]">
        <dt className="text-stone-600">{t('night')}</dt>
        <dd id={`${headingId}-night`} className="font-medium">
          {night}
        </dd>
        <dt className="text-stone-600">{t('checkIn')}</dt>
        <dd className="font-medium">{checkInTime}</dd>
        <dt className="text-stone-600">{t('roomType')}</dt>
        <dd className="font-medium">{booking.roomTypeName}</dd>
        <dt className="text-stone-600">{t('roomsBooked')}</dt>
        <dd className="font-medium">{booking.rooms}</dd>
        <dt className="text-stone-600">{t('bookingId')}</dt>
        <dd className="font-medium">{booking.id}</dd>
      </dl>

      {cancelError && (
        <p role="alert" className="mt-3 rounded-xl border border-red-300 bg-red-50 p-2 text-sm text-red-800">
          {t('cancelFailed')} {errorMessage(cancelError.error, t)}
        </p>
      )}

      {booking.status === 'confirmed' && checkInPassed && (
        <p className="mt-4 rounded-lg bg-amber-50 p-2 text-sm font-medium text-amber-900">
          {t('cannotCancel', { time: checkInTime, night })}
        </p>
      )}

      {booking.status === 'confirmed' && !checkInPassed && (
        <div className="mt-4 border-t border-stone-200 pt-4">
          {confirming ? (
            <div role="group" aria-label={t('confirmCancellation')} className="flex flex-wrap items-center gap-2">
              <span className="font-medium">{t('cancelQuestion')}</span>
              <button
                type="button"
                onClick={confirmCancel}
                className="rounded-lg bg-red-700 px-4 py-2 font-semibold text-white shadow hover:bg-red-800"
              >
                {t('yesCancel')}
              </button>
              <button
                ref={keepButtonRef}
                type="button"
                onClick={keepBooking}
                className="rounded-lg border border-stone-300 px-4 py-2 font-medium hover:bg-stone-100"
              >
                {t('noKeep')}
              </button>
            </div>
          ) : (
            <button
              ref={cancelButtonRef}
              type="button"
              onClick={askToConfirm}
              className="rounded-lg border border-red-700 px-4 py-2 font-medium text-red-800 hover:bg-red-50"
            >
              {t('cancelBooking')}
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
    <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-900">{t('confirmed')}</span>
  ) : (
    <span className="rounded-full bg-stone-200 px-3 py-1 text-sm font-semibold text-stone-800">{t('cancelled')}</span>
  )
}
