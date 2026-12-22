import { GuestHouseInfoPanel, Notices } from '@/features/guest-house-info'
import { RoomSearch, useRoomSelection } from '@/features/rooms'

/** Book a room: the search and booking flow, with published information beside it. */
export default function BookRoomPage() {
  const { guestHouses, guestHouseId, guestHouseName } = useRoomSelection()
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <RoomSearch />
      {/* Published information: after the booking flow in reading and Tab order. */}
      <aside className="space-y-6">
        {guestHouseId && <GuestHouseInfoPanel guestHouseId={guestHouseId} guestHouseName={guestHouseName} />}
        {/* Keyed by guest house, so choosing another one starts the notices on page 1. */}
        <Notices key={guestHouseId} guestHouseId={guestHouseId} guestHouses={guestHouses.data} />
      </aside>
    </div>
  )
}
