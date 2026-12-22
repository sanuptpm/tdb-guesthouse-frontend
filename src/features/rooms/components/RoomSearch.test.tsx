import { screen, waitFor, within } from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event'
import { configureApi, getBookings } from '@/api'
import { upcomingNights } from '@/shared/lib/time'
import { renderWithProviders } from '@/test/render'
import { BOOKING_WINDOW_NIGHTS } from '@/features/rooms/model/availability'
import { RoomSearch } from './RoomSearch'

const nights = upcomingNights(BOOKING_WINDOW_NIGHTS)

async function choose(user: UserEvent, guestHouseId: string, night: string) {
  const houseSelect = screen.getByLabelText('Guest house')
  await waitFor(() => expect(houseSelect).toBeEnabled())
  await user.selectOptions(houseSelect, guestHouseId)
  await user.selectOptions(screen.getByLabelText('Night'), night)
}

async function fillForm(user: UserEvent, rooms: string) {
  await user.type(screen.getByLabelText('Name'), 'Arjun Menon')
  await user.type(screen.getByLabelText('Phone number'), '9123456789')
  const roomsInput = screen.getByLabelText('Number of rooms')
  await user.clear(roomsInput)
  await user.type(roomsInput, rooms)
}

describe('RoomSearch', () => {
  it("shows the night's room types with check-in time and remaining rooms", async () => {
    const user = userEvent.setup()
    renderWithProviders(<RoomSearch />)
    await choose(user, 'sannidhanam', nights[1])

    const double = await screen.findByRole('radio', { name: /double room/i })
    expect(double).toBeEnabled()
    expect(double.closest('label')).toHaveTextContent(/check-in 2:00\s?pm/i)
    expect(double.closest('label')).toHaveTextContent('8 of 10 rooms left')
  })

  it('booking 2 rooms of a type with 8 remaining shows 6 remaining afterwards', async () => {
    const user = userEvent.setup()
    renderWithProviders(<RoomSearch />)
    await choose(user, 'sannidhanam', nights[1])
    await user.click(await screen.findByRole('radio', { name: /double room/i }))
    await fillForm(user, '2')
    await user.click(screen.getByRole('button', { name: 'Book' }))

    expect(await screen.findByText(/booking confirmed/i)).toBeInTheDocument()
    await waitFor(() =>
      expect(screen.getByRole('radio', { name: /double room/i }).closest('label')).toHaveTextContent(
        '6 of 10 rooms left',
      ),
    )
  })

  it('does not allow booking more rooms than remain', async () => {
    const user = userEvent.setup()
    renderWithProviders(<RoomSearch />)
    await choose(user, 'sannidhanam', nights[1])
    await user.click(await screen.findByRole('radio', { name: /double room/i }))
    await fillForm(user, '9')
    await user.click(screen.getByRole('button', { name: 'Book' }))

    expect(screen.getByLabelText('Number of rooms')).toHaveAccessibleDescription(/only 8 rooms are left/i)
    expect(screen.getByLabelText('Number of rooms')).toHaveAttribute('aria-invalid', 'true')
    expect(await getBookings('9123456789')).toHaveLength(0)
  })

  it('disables fully booked room types', async () => {
    const user = userEvent.setup()
    renderWithProviders(<RoomSearch />)
    await choose(user, 'sannidhanam', nights[2])

    const double = await screen.findByRole('radio', { name: /double room/i })
    expect(double).toBeDisabled()
    expect(double.closest('label')).toHaveTextContent('Fully booked')
  })

  it('disables room types whose check-in time has passed', async () => {
    const user = userEvent.setup()
    renderWithProviders(<RoomSearch />)
    await choose(user, 'sannidhanam', nights[0])

    const fieldset = await screen.findByRole('group', { name: 'Room type' })
    const radios = within(fieldset).getAllByRole('radio')
    expect(radios).toHaveLength(3)
    radios.forEach((radio) => expect(radio).toBeDisabled())
    expect(within(fieldset).getAllByText('Check-in time has passed')).toHaveLength(3)
  })

  it('shows an error with a retry when loading rooms fails', async () => {
    const user = userEvent.setup()
    renderWithProviders(<RoomSearch />)
    await waitFor(() => expect(screen.getByLabelText('Guest house')).toBeEnabled())

    configureApi({ failureRate: 1 })
    await choose(user, 'pamba', nights[1])
    expect(await screen.findByRole('alert')).toHaveTextContent(/couldn't load rooms/i)

    configureApi({ failureRate: 0 })
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    expect(await screen.findByRole('group', { name: 'Room type' })).toBeInTheDocument()
  })
})
