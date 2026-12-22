import type { BookingSummary } from '../../api'
import { formatCheckInTime, formatNight } from '../../lib/format'

interface BookingListProps {
  bookings: BookingSummary[]
}

export function BookingList({ bookings }: BookingListProps) {
  return (
    <ul className="space-y-3">
      {bookings.map((booking) => (
        <li key={booking.id}>
          <article aria-labelledby={`booking-${booking.id}`} className="rounded border border-gray-300 bg-white p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <h3 id={`booking-${booking.id}`} className="font-semibold">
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
          </article>
        </li>
      ))}
    </ul>
  )
}

function StatusBadge({ status }: { status: BookingSummary['status'] }) {
  return status === 'confirmed' ? (
    <span className="rounded bg-green-100 px-2 py-0.5 text-sm font-medium text-green-900">Confirmed</span>
  ) : (
    <span className="rounded bg-gray-200 px-2 py-0.5 text-sm font-medium text-gray-800">Cancelled</span>
  )
}
