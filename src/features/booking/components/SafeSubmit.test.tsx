import { screen, waitFor } from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event'
import { configureApi, getBookings } from '@/api'
import { upcomingNights } from '@/shared/lib/time'
import { renderWithProviders } from '@/test/render'
import { BOOKING_WINDOW_NIGHTS } from '@/features/rooms/model/availability'
import { RoomSearch } from '@/features/rooms/components/RoomSearch'

const PHONE = '9123456789'
const tomorrow = upcomingNights(BOOKING_WINDOW_NIGHTS)[1]

/** Open Sannidhanam tomorrow (Double Room: 8 of 10 left) and fill the form. */
async function openFilledForm(user: UserEvent, rooms: string) {
  renderWithProviders(<RoomSearch />, { route: `/?house=sannidhanam&night=${tomorrow}` })
  await user.click(await screen.findByRole('radio', { name: /double room/i }))
  await user.type(screen.getByLabelText('Name'), 'Arjun Menon')
  await user.type(screen.getByLabelText('Phone number'), PHONE)
  await user.clear(screen.getByLabelText('Number of rooms'))
  await user.type(screen.getByLabelText('Number of rooms'), rooms)
}

const doubleRoomLabel = () => screen.getByRole('radio', { name: /double room/i }).closest('label')

async function bookingsForPhone() {
  configureApi({ failureRate: 0 })
  return getBookings(PHONE)
}

describe('Safe submit', () => {
  it('double-clicking Book creates one booking', async () => {
    const user = userEvent.setup()
    await openFilledForm(user, '2')
    configureApi({ minDelayMs: 100, maxDelayMs: 100 }) // a slow network

    await user.dblClick(screen.getByRole('button', { name: 'Book' }))

    expect(await screen.findByText(/booking confirmed/i)).toBeInTheDocument()
    expect(await bookingsForPhone()).toHaveLength(1)
    await waitFor(() => expect(doubleRoomLabel()).toHaveTextContent('6 of 10 rooms left'))
  })

  it('disables Book and shows progress while the request is in flight', async () => {
    const user = userEvent.setup()
    await openFilledForm(user, '2')
    configureApi({ minDelayMs: 100, maxDelayMs: 100 })

    await user.click(screen.getByRole('button', { name: 'Book' }))

    expect(screen.getByRole('button', { name: 'Booking…' })).toBeDisabled()
    expect(await screen.findByText(/booking confirmed/i)).toBeInTheDocument()
  })

  it('after a failed booking the form keeps its values and a retry succeeds', async () => {
    const user = userEvent.setup()
    await openFilledForm(user, '2')

    configureApi({ failureRate: 1, lostResponseShare: 0 }) // fails before reaching the server
    await user.click(screen.getByRole('button', { name: 'Book' }))

    expect(await screen.findByText(/booking failed/i)).toBeInTheDocument()
    expect(screen.getByLabelText('Name')).toHaveValue('Arjun Menon')
    expect(screen.getByLabelText('Phone number')).toHaveValue(PHONE)
    expect(screen.getByLabelText('Number of rooms')).toHaveValue(2)

    configureApi({ failureRate: 0 })
    await user.click(screen.getByRole('button', { name: 'Book' }))

    expect(await screen.findByText(/booking confirmed/i)).toBeInTheDocument()
    expect(await bookingsForPhone()).toHaveLength(1)
  })

  it('a retry after a lost response does not create a second booking', async () => {
    const user = userEvent.setup()
    await openFilledForm(user, '2')

    configureApi({ failureRate: 1, lostResponseShare: 1 }) // reaches the server, response lost
    await user.click(screen.getByRole('button', { name: 'Book' }))
    expect(await screen.findByText(/booking failed/i)).toBeInTheDocument()

    configureApi({ failureRate: 0 })
    await user.click(screen.getByRole('button', { name: 'Book' }))

    expect(await screen.findByText(/booking confirmed/i)).toBeInTheDocument()
    const bookings = await getBookings(PHONE)
    expect(bookings).toHaveLength(1)
    expect(screen.getByText(new RegExp(`Booking ID ${bookings[0].id}`))).toBeInTheDocument()
    await waitFor(() => expect(doubleRoomLabel()).toHaveTextContent('6 of 10 rooms left'))
  })

  it('a retry still works when the lost booking took the last rooms', async () => {
    const user = userEvent.setup()
    await openFilledForm(user, '8')

    configureApi({ failureRate: 1, lostResponseShare: 1 })
    await user.click(screen.getByRole('button', { name: 'Book' }))
    expect(await screen.findByText(/booking failed/i)).toBeInTheDocument()

    // On the same bad network, refreshing the room list fails too. The form and
    // what the devotee typed must survive that.
    expect(await screen.findByText(/couldn't load rooms/i)).toBeInTheDocument()
    expect(screen.getByLabelText('Name')).toHaveValue('Arjun Menon')

    // Once the list loads again it shows the room type as fully booked (by this booking)...
    configureApi({ failureRate: 0 })
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    await waitFor(() => expect(doubleRoomLabel()).toHaveTextContent('Fully booked'))

    // ...yet retrying the booking is still allowed, and returns the original booking.

    await user.click(screen.getByRole('button', { name: 'Book' }))

    expect(await screen.findByText(/booking confirmed/i)).toBeInTheDocument()
    expect(await getBookings(PHONE)).toHaveLength(1)
  })

  it('editing a field and changing it back is still a retry, not a new booking', async () => {
    const user = userEvent.setup()
    await openFilledForm(user, '2')

    configureApi({ failureRate: 1, lostResponseShare: 1 })
    await user.click(screen.getByRole('button', { name: 'Book' }))
    expect(await screen.findByText(/booking failed/i)).toBeInTheDocument()

    // The devotee fiddles with the name, ending with the same value.
    await user.type(screen.getByLabelText('Name'), 'x')
    await user.type(screen.getByLabelText('Name'), '{Backspace}')
    expect(screen.getByLabelText('Name')).toHaveValue('Arjun Menon')

    configureApi({ failureRate: 0 })
    await user.click(screen.getByRole('button', { name: 'Book' }))

    expect(await screen.findByText(/booking confirmed/i)).toBeInTheDocument()
    expect(await getBookings(PHONE)).toHaveLength(1)
  })

  it('changing the details after a failure books them as a new booking', async () => {
    const user = userEvent.setup()
    await openFilledForm(user, '2')

    configureApi({ failureRate: 1, lostResponseShare: 1 })
    await user.click(screen.getByRole('button', { name: 'Book' }))
    expect(await screen.findByText(/booking failed/i)).toBeInTheDocument()

    await user.clear(screen.getByLabelText('Number of rooms'))
    await user.type(screen.getByLabelText('Number of rooms'), '1')
    configureApi({ failureRate: 0 })
    await user.click(screen.getByRole('button', { name: 'Book' }))

    expect(await screen.findByText(/booking confirmed/i)).toBeInTheDocument()
    expect((await getBookings(PHONE)).map((b) => b.rooms)).toEqual([2, 1])
  })
})

