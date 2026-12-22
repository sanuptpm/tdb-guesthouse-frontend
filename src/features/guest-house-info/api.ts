import * as mockApi from '@/api'
import type { Announcement, GuestHouseInfo } from '@/api'
import { api, run } from '@/shared/api/baseApi'

/** Published content: read-only, and not needed to book, so a failure never blocks booking. */
export const guestHouseInfoApi = api.injectEndpoints({
  endpoints: (build) => ({
    getGuestHouseInfo: build.query<GuestHouseInfo, string>({
      queryFn: (guestHouseId) => run(() => mockApi.getGuestHouseInfo(guestHouseId)),
    }),
    getAnnouncements: build.query<Announcement[], void>({
      queryFn: () => run(() => mockApi.getAnnouncements()),
    }),
  }),
})

export const { useGetGuestHouseInfoQuery, useGetAnnouncementsQuery } = guestHouseInfoApi
