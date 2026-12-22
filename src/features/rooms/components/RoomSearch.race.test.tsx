import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ApiError, GUEST_HOUSES, type GuestHouse, type RoomType } from '@/api'
import { getGuestHouses, getRooms } from '@/api/mockApi'
import { upcomingNights } from '@/shared/lib/time'
import { renderWithProviders } from '@/test/render'
import { BOOKING_WINDOW_NIGHTS } from '@/features/rooms/model/availability'
import { RoomSearch } from './RoomSearch'

// Replace getRooms (and optionally getGuestHouses) so each response is held until
// the test releases it. getGuestHouses keeps its real behaviour unless a test overrides it.
vi.mock('@/api/mockApi', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/api/mockApi')>()
  return { ...actual, getRooms: vi.fn(), getGuestHouses: vi.fn(actual.getGuestHouses) }
})

const night = upcomingNights(BOOKING_WINDOW_NIGHTS)[1]

function room(guestHouseId: string, name: string): RoomType {
  return {
    id: `${guestHouseId}-test`,
    guestHouseId,
    date: night,
    name,
    checkInTime: '14:00',
    totalRooms: 10,
    remainingRooms: 5,
    typeKey: 'double',
  }
}

describe('RoomSearch with out-of-order responses', () => {
  it('a slow response for an earlier selection does not overwrite the current one', async () => {
    const pending = new Map<string, (rooms: RoomType[]) => void>()
    vi.mocked(getRooms).mockImplementation(
      (guestHouseId) => new Promise((resolve) => pending.set(guestHouseId, resolve)),
    )

    const user = userEvent.setup()
    renderWithProviders(<RoomSearch />, { route: `/?night=${night}` })
    const houseSelect = screen.getByLabelText('Guest house')
    await waitFor(() => expect(houseSelect).toBeEnabled())

    // Devotee picks Sannidhanam, then quickly switches to Pamba.
    await user.selectOptions(houseSelect, 'sannidhanam')
    await user.selectOptions(houseSelect, 'pamba')
    await waitFor(() => expect(pending.has('sannidhanam') && pending.has('pamba')).toBe(true))

    // The newer request (Pamba) answers first...
    await act(async () => pending.get('pamba')!([room('pamba', 'Pamba Test Room')]))
    expect(await screen.findByText('Pamba Test Room')).toBeInTheDocument()

    // ...then the older, slower one (Sannidhanam) arrives late.
    await act(async () => pending.get('sannidhanam')!([room('sannidhanam', 'Sannidhanam Test Room')]))

    expect(screen.queryByText('Sannidhanam Test Room')).not.toBeInTheDocument()
    expect(screen.getByText('Pamba Test Room')).toBeInTheDocument()
    expect(houseSelect).toHaveValue('pamba')
  })

  it("does not keep showing the previous selection's rooms while the new ones load", async () => {
    const pending = new Map<string, (rooms: RoomType[]) => void>()
    vi.mocked(getRooms).mockImplementation(
      (guestHouseId) => new Promise((resolve) => pending.set(guestHouseId, resolve)),
    )

    const user = userEvent.setup()
    renderWithProviders(<RoomSearch />, { route: `/?night=${night}` })
    const houseSelect = screen.getByLabelText('Guest house')
    await waitFor(() => expect(houseSelect).toBeEnabled())

    await user.selectOptions(houseSelect, 'sannidhanam')
    await waitFor(() => expect(pending.has('sannidhanam')).toBe(true))
    await act(async () => pending.get('sannidhanam')!([room('sannidhanam', 'Sannidhanam Test Room')]))
    expect(await screen.findByText('Sannidhanam Test Room')).toBeInTheDocument()

    // Switch to Pamba; its response has not arrived yet.
    await user.selectOptions(houseSelect, 'pamba')

    expect(screen.queryByText('Sannidhanam Test Room')).not.toBeInTheDocument()
    expect(screen.getByText('Loading rooms…')).toBeInTheDocument()
  })

  it('does not flash a rooms error when a shared link names an unknown guest house', async () => {
    // The guest house list is slow; the rooms request fails with NOT_FOUND first.
    let releaseGuestHouses!: (houses: GuestHouse[]) => void
    vi.mocked(getGuestHouses).mockImplementationOnce(
      () => new Promise((resolve) => (releaseGuestHouses = resolve)),
    )
    vi.mocked(getRooms).mockRejectedValue(new ApiError('NOT_FOUND', 'This guest house does not exist.'))

    renderWithProviders(<RoomSearch />, { route: `/?house=nowhere&night=${night}` })
    await waitFor(() => expect(getRooms).toHaveBeenCalledWith('nowhere', night))
    await act(async () => {})

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()

    await act(async () => releaseGuestHouses(structuredClone(GUEST_HOUSES)))
    expect(await screen.findByText(/couldn't find the guest house in this link/i)).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
