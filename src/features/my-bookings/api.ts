import * as mockApi from '@/api'
import type { Booking, BookingSummary, Page } from '@/api'
import { api, roomsTag, run } from '@/shared/api/baseApi'

export const BOOKINGS_PAGE_SIZE = 3

/** One page of a phone number's bookings (normalised phone). */
export interface BookingsArgs {
  phone: string
  page: number
  pageSize: number
}

export const myBookingsApi = api.injectEndpoints({
  endpoints: (build) => ({
    getBookings: build.query<Page<BookingSummary>, BookingsArgs>({
      queryFn: ({ phone, page, pageSize }) => run(() => mockApi.getBookings(phone, { page, pageSize })),
      // One tag per phone covers all its pages: a new booking refetches whichever page is shown.
      providesTags: (_result, _error, { phone }) => [{ type: 'Bookings', id: phone }],
    }),
    /** `listArgs` is the page on screen, whose cached copy changes at once. */
    cancelBooking: build.mutation<Booking, { bookingId: string; listArgs: BookingsArgs }>({
      queryFn: ({ bookingId }) => run(() => mockApi.cancelBooking(bookingId)),
      // Optimistic update: show the booking as cancelled immediately, and put it back
      // exactly as it was if the server call fails.
      async onQueryStarted({ bookingId, listArgs }, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          myBookingsApi.util.updateQueryData('getBookings', listArgs, (page) => {
            const booking = page.items.find((b) => b.id === bookingId)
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
