import * as mockApi from '@/api'
import type { Booking, BookingSummary } from '@/api'
import { api, roomsTag, run } from '@/shared/api/baseApi'

export const myBookingsApi = api.injectEndpoints({
  endpoints: (build) => ({
    /** Argument: a normalised phone number. */
    getBookings: build.query<BookingSummary[], string>({
      queryFn: (phone) => run(() => mockApi.getBookings(phone)),
      providesTags: (_result, _error, phone) => [{ type: 'Bookings', id: phone }],
    }),
    /** `phone` is the getBookings argument whose cached list should change at once. */
    cancelBooking: build.mutation<Booking, { bookingId: string; phone: string }>({
      queryFn: ({ bookingId }) => run(() => mockApi.cancelBooking(bookingId)),
      // Optimistic update: show the booking as cancelled immediately, and put it back
      // exactly as it was if the server call fails.
      async onQueryStarted({ bookingId, phone }, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          myBookingsApi.util.updateQueryData('getBookings', phone, (bookings) => {
            const booking = bookings.find((b) => b.id === bookingId)
            if (booking) booking.status = 'cancelled'
          }),
        )
        try {
          await queryFulfilled
        } catch {
          patch.undo()
        }
      },
      // The released rooms change that night's availability.
      invalidatesTags: (result) => (result ? [roomsTag(result)] : []),
    }),
  }),
})

export const { useGetBookingsQuery, useCancelBookingMutation } = myBookingsApi
