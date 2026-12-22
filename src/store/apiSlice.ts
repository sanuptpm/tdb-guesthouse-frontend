import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react'
import * as mockApi from '../api'
import {
  ApiError,
  type ApiErrorCode,
  type Booking,
  type BookingRequest,
  type Announcement,
  type BookingSummary,
  type GuestHouse,
  type GuestHouseInfo,
  type RoomType,
} from '../api'

/** Plain, serialisable error kept in the Redux store (class instances are not). */
export interface ApiErrorPayload {
  code: ApiErrorCode | 'UNKNOWN'
  message: string
}

function toErrorPayload(error: unknown): ApiErrorPayload {
  if (error instanceof ApiError) return { code: error.code, message: error.message }
  return { code: 'UNKNOWN', message: 'Something went wrong. Please try again.' }
}

/** Adapt a mock API promise to RTK Query's `{ data } | { error }` result. */
async function run<T>(call: () => Promise<T>): Promise<{ data: T } | { error: ApiErrorPayload }> {
  try {
    return { data: await call() }
  } catch (error) {
    return { error: toErrorPayload(error) }
  }
}

export interface RoomsArgs {
  guestHouseId: string
  date: string
}

const roomsTagId = ({ guestHouseId, date }: RoomsArgs) => `${guestHouseId}|${date}`

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fakeBaseQuery<ApiErrorPayload>(),
  tagTypes: ['Rooms', 'Bookings'],
  endpoints: (build) => ({
    getGuestHouses: build.query<GuestHouse[], void>({
      queryFn: () => run(() => mockApi.getGuestHouses()),
    }),
    getRooms: build.query<RoomType[], RoomsArgs>({
      queryFn: ({ guestHouseId, date }) => run(() => mockApi.getRooms(guestHouseId, date)),
      providesTags: (_result, _error, args) => [{ type: 'Rooms', id: roomsTagId(args) }],
    }),
    /** Published content: read-only, and not needed to book, so a failure never blocks booking. */
    getGuestHouseInfo: build.query<GuestHouseInfo, string>({
      queryFn: (guestHouseId) => run(() => mockApi.getGuestHouseInfo(guestHouseId)),
    }),
    getAnnouncements: build.query<Announcement[], void>({
      queryFn: () => run(() => mockApi.getAnnouncements()),
    }),
    createBooking: build.mutation<Booking, BookingRequest>({
      queryFn: (request) => run(() => mockApi.createBooking(request)),
      // Refetch availability even after a failure: remaining rooms may have changed.
      invalidatesTags: (_result, _error, request) => [{ type: 'Rooms', id: roomsTagId(request) }, 'Bookings'],
    }),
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
          api.util.updateQueryData('getBookings', phone, (bookings) => {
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
      invalidatesTags: (result) =>
        result ? [{ type: 'Rooms', id: roomsTagId({ guestHouseId: result.guestHouseId, date: result.date }) }] : [],
    }),
  }),
})

export const {
  useGetGuestHousesQuery,
  useGetRoomsQuery,
  useGetGuestHouseInfoQuery,
  useGetAnnouncementsQuery,
  useCreateBookingMutation,
  useGetBookingsQuery,
  useCancelBookingMutation,
} = api
