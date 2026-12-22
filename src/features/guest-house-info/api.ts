import * as mockApi from '@/api'
import type { Announcement, GuestHouseInfo, Page } from '@/api'
import { api, run } from '@/shared/api/baseApi'

export const NOTICES_PAGE_SIZE = 3

export interface NoticesArgs {
  /** Its notices come first; null for none selected. */
  guestHouseId: string | null
  page: number
  pageSize: number
}

/** Published content: read-only, and not needed to book, so a failure never blocks booking. */
export const guestHouseInfoApi = api.injectEndpoints({
  endpoints: (build) => ({
    getGuestHouseInfo: build.query<GuestHouseInfo, string>({
      queryFn: (guestHouseId) => run(() => mockApi.getGuestHouseInfo(guestHouseId)),
    }),
    getAnnouncements: build.query<Page<Announcement>, NoticesArgs>({
      queryFn: (args) => run(() => mockApi.getAnnouncements(args)),
    }),
  }),
})

export const { useGetGuestHouseInfoQuery, useGetAnnouncementsQuery } = guestHouseInfoApi
