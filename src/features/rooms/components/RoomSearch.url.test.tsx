import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { upcomingNights } from '@/shared/lib/time'
import { renderWithProviders } from '@/test/render'
import { BOOKING_WINDOW_NIGHTS } from '@/features/rooms/model/availability'
import { RoomSearch } from './RoomSearch'

const nights = upcomingNights(BOOKING_WINDOW_NIGHTS)

describe('RoomSearch shareable filters', () => {
  it('opening a shared link shows the same guest house and night', async () => {
    renderWithProviders(<RoomSearch />, { route: `/?house=pamba&night=${nights[3]}` })

    await waitFor(() => expect(screen.getByLabelText('Guest house')).toHaveValue('pamba'))
    expect(screen.getByLabelText('Night')).toHaveValue(nights[3])
    // Pamba is fully booked on that night in the seed data.
    expect(await screen.findAllByText('Fully booked')).toHaveLength(3)
  })

  it('writes the selection to the URL', async () => {
    const user = userEvent.setup()
    const { router } = renderWithProviders(<RoomSearch />)
    await waitFor(() => expect(screen.getByLabelText('Guest house')).toBeEnabled())

    await user.selectOptions(screen.getByLabelText('Guest house'), 'ettumanoor')
    await user.selectOptions(screen.getByLabelText('Night'), nights[2])

    expect(router.state.location.search).toBe(`?house=ettumanoor&night=${nights[2]}`)
  })

  it('the back button returns to the previous selection', async () => {
    const user = userEvent.setup()
    const { router } = renderWithProviders(<RoomSearch />, { route: `/?house=sannidhanam&night=${nights[1]}` })
    const houseSelect = screen.getByLabelText('Guest house')
    await waitFor(() => expect(houseSelect).toHaveValue('sannidhanam'))

    // Select a room type, then switch guest house.
    await user.click(await screen.findByRole('radio', { name: /double room/i }))
    await user.selectOptions(houseSelect, 'pamba')
    expect(houseSelect).toHaveValue('pamba')

    await act(() => router.navigate(-1))

    expect(houseSelect).toHaveValue('sannidhanam')
    expect(screen.getByLabelText('Night')).toHaveValue(nights[1])
    // The earlier room type choice is not carried over.
    expect(await screen.findByRole('radio', { name: /double room/i })).not.toBeChecked()
  })

  it('falls back to tonight when a shared night has expired', async () => {
    renderWithProviders(<RoomSearch />, { route: '/?house=pamba&night=2020-01-01' })

    expect(await screen.findByText(/night in this link can't be booked any more/i)).toBeInTheDocument()
    expect(screen.getByLabelText('Night')).toHaveValue(nights[0])
  })

  it('asks the devotee to choose when a shared guest house does not exist', async () => {
    renderWithProviders(<RoomSearch />, { route: `/?house=nowhere&night=${nights[1]}` })

    expect(await screen.findByText(/couldn't find the guest house in this link/i)).toBeInTheDocument()
    expect(screen.getByLabelText('Guest house')).toHaveValue('')
    expect(screen.getByText('Choose a guest house to see its rooms.')).toBeInTheDocument()
  })
})
