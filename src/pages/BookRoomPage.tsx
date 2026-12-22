import { GuestHouseInfoPanel, Notices } from '@/features/guest-house-info'
import { RoomSearch, useRoomSelection } from '@/features/rooms'
import { useT } from '@/shared/i18n'
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary'
import { SectionErrorFallback } from '@/shared/ui/SectionErrorFallback'

/** Book a room: the search and booking flow, with published information beside it. */
export default function BookRoomPage() {
  const t = useT()
  const { guestHouses, guestHouseId, guestHouseName } = useRoomSelection()
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <RoomSearch />
      {/* Published information: after the booking flow in reading and Tab order.
          Each panel has its own error boundary: they are optional, so a crash in
          one must never take down the booking flow beside it. */}
      <aside className="space-y-6">
        {guestHouseId && (
          <ErrorBoundary
            name="section:guest-house-info"
            resetKeys={[guestHouseId]}
            fallback={(props) => (
              <SectionErrorFallback {...props} section={t('aboutGuestHouse', { guestHouse: guestHouseName })} />
            )}
          >
            <GuestHouseInfoPanel guestHouseId={guestHouseId} guestHouseName={guestHouseName} />
          </ErrorBoundary>
        )}
        <ErrorBoundary
          name="section:notices"
          resetKeys={[guestHouseId]}
          fallback={(props) => <SectionErrorFallback {...props} section={t('notices')} />}
        >
          {/* Keyed by guest house, so choosing another one starts the notices on page 1. */}
          <Notices key={guestHouseId} guestHouseId={guestHouseId} guestHouses={guestHouses.data} />
        </ErrorBoundary>
      </aside>
    </div>
  )
}
