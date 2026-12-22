import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react'
import { ApiError, type ApiErrorCode } from '@/api'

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
export async function run<T>(call: () => Promise<T>): Promise<{ data: T } | { error: ApiErrorPayload }> {
  try {
    return { data: await call() }
  } catch (error) {
    return { error: toErrorPayload(error) }
  }
}

/** Cache tag for one guest house's rooms on one night. Shared because several features invalidate it. */
export const roomsTag = ({ guestHouseId, date }: { guestHouseId: string; date: string }) =>
  ({ type: 'Rooms', id: `${guestHouseId}|${date}` }) as const

/**
 * The one RTK Query API slice. It has no endpoints of its own: each feature adds
 * its endpoints with `api.injectEndpoints` in its own `api.ts`, so the data layer
 * grows with the features and a feature's endpoints load with its code.
 * Tags are declared here because features invalidate each other's data
 * (a booking changes the rooms list).
 */
export const api = createApi({
  reducerPath: 'api',
  baseQuery: fakeBaseQuery<ApiErrorPayload>(),
  tagTypes: ['Rooms', 'Bookings'],
  endpoints: () => ({}),
})
