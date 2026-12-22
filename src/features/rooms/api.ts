import * as mockApi from '@/api'
import type { GuestHouse, RoomType } from '@/api'
import { api, roomsTag, run } from '@/shared/api/baseApi'

export interface RoomsArgs {
  guestHouseId: string
  date: string
}

export const roomsApi = api.injectEndpoints({
  endpoints: (build) => ({
    getGuestHouses: build.query<GuestHouse[], void>({
      queryFn: () => run(() => mockApi.getGuestHouses()),
    }),
    getRooms: build.query<RoomType[], RoomsArgs>({
      queryFn: ({ guestHouseId, date }) => run(() => mockApi.getRooms(guestHouseId, date)),
      providesTags: (_result, _error, args) => [roomsTag(args)],
    }),
  }),
})

export const { useGetGuestHousesQuery, useGetRoomsQuery } = roomsApi
