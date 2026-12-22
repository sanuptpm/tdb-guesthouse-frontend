import type { RoomFacilities, RoomType } from '@/api'
import { useLocalized, useT } from '@/shared/i18n'
import { formatCheckInTime } from '@/shared/lib/format'
import { roomAvailability } from '@/features/rooms/model/availability'

interface RoomListProps {
  rooms: RoomType[]
  /** Published facilities by room type; shown when loaded. */
  facilities?: RoomFacilities[]
  selectedRoomTypeId: string | null
  onSelect: (roomTypeId: string) => void
  now: Date
}

export function RoomList({ rooms, facilities, selectedRoomTypeId, onSelect, now }: RoomListProps) {
  const t = useT()
  const localized = useLocalized()
  const unavailableReason = { 'sold-out': t('fullyBooked'), 'checkin-passed': t('checkInPassed') }
  return (
    <fieldset>
      <legend className="mb-3 text-lg font-bold text-maroon-800">{t('roomType')}</legend>
      <div className="grid gap-3 sm:grid-cols-3">
        {rooms.map((room) => {
          const availability = roomAvailability(room, now)
          const disabled = availability !== 'available'
          const selected = selectedRoomTypeId === room.id
          const inputId = `room-${room.id}`
          const offers = facilities?.find((f) => f.typeKey === room.typeKey)
          const share = room.totalRooms > 0 ? room.remainingRooms / room.totalRooms : 0
          return (
            <label
              key={room.id}
              htmlFor={inputId}
              className={`relative flex flex-col gap-2 rounded-2xl border-2 p-4 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-blue-900 ${
                disabled
                  ? 'cursor-not-allowed border-dashed border-stone-300 bg-stone-100 text-stone-600'
                  : selected
                    ? 'cursor-pointer border-maroon-700 bg-maroon-50 shadow-md'
                    : 'cursor-pointer border-stone-200 bg-white shadow-sm hover:-translate-y-0.5 hover:border-maroon-700 hover:shadow-md'
              }`}
            >
              <span className="flex items-start justify-between gap-2">
                <span className="font-bold">{room.name}</span>
                <input
                  id={inputId}
                  type="radio"
                  name="roomType"
                  value={room.id}
                  checked={selected}
                  disabled={disabled}
                  onChange={() => onSelect(room.id)}
                  className="mt-1 h-4 w-4 accent-maroon-700"
                />
              </span>
              <span className="text-sm">{t('checkInAt', { time: formatCheckInTime(room.date, room.checkInTime, t('locale')) })}</span>
              <span className="text-sm font-medium">{t('roomsLeft', { left: room.remainingRooms, total: room.totalRooms })}</span>
              {/* Visual only: the numbers above say the same thing in text. */}
              <span aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-stone-200">
                <span
                  className={`block h-full rounded-full ${share > 0.5 ? 'bg-green-600' : share > 0 ? 'bg-saffron-500' : 'bg-stone-400'}`}
                  style={{ width: `${Math.round(share * 100)}%` }}
                />
              </span>
              {offers && (
                <span className="border-t border-stone-200 pt-2 text-xs text-stone-700">
                  <span className="font-semibold">{t('sleeps', { count: offers.sleeps })}</span>
                  {offers.features.map((feature) => (
                    <span key={feature.en} className="block">
                      {localized(feature)}
                    </span>
                  ))}
                </span>
              )}
              {disabled && (
                <span className="self-start rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-800">
                  {unavailableReason[availability]}
                </span>
              )}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
