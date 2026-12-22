import * as mockApi from '@/api'
import type { Booking, BookingRequest } from '@/api'
import { api, roomsTag, run } from '@/shared/api/baseApi'

export const bookingApi = api.injectEndpoints({
  endpoints: (build) => ({
    createBooking: build.mutation<Booking, BookingRequest>({
      queryFn: (request) => run(() => mockApi.createBooking(request)),
      // Refetch availability even after a failure: remaining rooms may have changed.
      invalidatesTags: (_result, _error, request) => [roomsTag(request), 'Bookings'],
    }),
  }),
})

export const { useCreateBookingMutation } = bookingApi
