import { screen, waitFor, within } from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event'
import { configureApi, getRooms, SEED_PHONE } from '../../api'
import { upcomingNights } from '../../api/time'
import { formatNight } from '../../lib/format'
import { renderWithProviders } from '../../test/render'
import { MyBookings } from './MyBookings'

const nights = upcomingNights(7)

async function lookUp(user: UserEvent, phone: string) {
  await user.type(screen.getByLabelText('Phone number'), phone)
  await user.click(screen.getByRole('button', { name: 'Show bookings' }))
}

/** The seeded upcoming booking: Ettumanoor, night 5, 2 × Double Room. */
const upcoming = () => screen.getByRole('article', { name: 'Ettumanoor Guest House' })
/** The seeded booking for tonight at Sannidhanam, whose check-in has passed. */
const tonight = () => screen.getByRole('article', { name: 'Sannidhanam Guest House' })

async function ettumanoorDoubleLeft() {
  configureApi({ failureRate: 0, minDelayMs: 0, maxDelayMs: 0 })
  return (await getRooms('ettumanoor', nights[4])).find((r) => r.id.endsWith('-double'))?.remainingRooms
}

describe('MyBookings', () => {
  it("shows a devotee's bookings with guest house, night, room type, rooms and status", async () => {
    const user = userEvent.setup()
    renderWithProviders(<MyBookings />)
    await lookUp(user, '+91 98765 43210')

    expect(await screen.findAllByRole('article')).toHaveLength(2)
    const booking = within(upcoming())
    expect(booking.getByText(formatNight(nights[4]))).toBeInTheDocument()
    expect(booking.getByText('Double Room')).toBeInTheDocument()
    expect(booking.getByText('2')).toBeInTheDocument()
    expect(booking.getByText('Confirmed')).toBeInTheDocument()
  })

  it('validates the phone number before looking up', async () => {
    const user = userEvent.setup()
    renderWithProviders(<MyBookings />)
    await lookUp(user, '12345')

    expect(screen.getByLabelText('Phone number')).toHaveAccessibleDescription(/valid 10-digit/i)
    expect(screen.queryByText(/loading bookings/i)).not.toBeInTheDocument()
  })

  it('says so when a phone number has no bookings', async () => {
    const user = userEvent.setup()
    renderWithProviders(<MyBookings />)
    await lookUp(user, '9000000000')

    expect(await screen.findByText('No bookings found for this phone number.')).toBeInTheDocument()
  })

  it('shows the booking as cancelled at once, before the server answers', async () => {
    const user = userEvent.setup()
    renderWithProviders(<MyBookings />)
    await lookUp(user, SEED_PHONE)
    await screen.findAllByRole('article')
    const roomsBefore = await ettumanoorDoubleLeft()

    configureApi({ minDelayMs: 1000, maxDelayMs: 1000 }) // slow network: the server answers after 1 s
    await user.click(within(upcoming()).getByRole('button', { name: 'Cancel booking' }))
    await user.click(within(upcoming()).getByRole('button', { name: 'Yes, cancel' }))

    // Optimistic: shown well before the server answers (RTK Query applies it on the next tick).
    expect(await within(upcoming()).findByText('Cancelled', {}, { timeout: 200 })).toBeInTheDocument()
    expect(within(upcoming()).queryByRole('button', { name: 'Cancel booking' })).not.toBeInTheDocument()

    // Once the server confirms, it stays cancelled and the rooms are released.
    await waitFor(async () => expect(await ettumanoorDoubleLeft()).toBe(roomsBefore! + 2), { timeout: 2000 })
    expect(within(upcoming()).getByText('Cancelled')).toBeInTheDocument()
  })

  it('returns the booking to its previous state and shows an error when cancelling fails', async () => {
    const user = userEvent.setup()
    renderWithProviders(<MyBookings />)
    await lookUp(user, SEED_PHONE)
    await screen.findAllByRole('article')

    configureApi({ failureRate: 1, minDelayMs: 300, maxDelayMs: 300 })
    await user.click(within(upcoming()).getByRole('button', { name: 'Cancel booking' }))
    await user.click(within(upcoming()).getByRole('button', { name: 'Yes, cancel' }))
    expect(await within(upcoming()).findByText('Cancelled', {}, { timeout: 200 })).toBeInTheDocument()

    expect(await within(upcoming()).findByRole('alert')).toHaveTextContent(/couldn't cancel.*still confirmed/i)
    expect(await within(upcoming()).findByText('Confirmed')).toBeInTheDocument()
    expect(within(upcoming()).queryByText('Cancelled')).not.toBeInTheDocument()
    expect(within(upcoming()).getByRole('button', { name: 'Cancel booking' })).toBeInTheDocument()
  })

  it('does nothing when the devotee chooses to keep the booking', async () => {
    const user = userEvent.setup()
    renderWithProviders(<MyBookings />)
    await lookUp(user, SEED_PHONE)
    await screen.findAllByRole('article')

    await user.click(within(upcoming()).getByRole('button', { name: 'Cancel booking' }))
    await user.click(within(upcoming()).getByRole('button', { name: 'No, keep it' }))

    expect(within(upcoming()).getByText('Confirmed')).toBeInTheDocument()
    expect(await ettumanoorDoubleLeft()).toBeDefined()
  })

  it('has no cancel action once check-in has passed, and says why', async () => {
    const user = userEvent.setup()
    renderWithProviders(<MyBookings />)
    await lookUp(user, SEED_PHONE)
    await screen.findAllByRole('article')

    expect(within(tonight()).queryByRole('button', { name: /cancel/i })).not.toBeInTheDocument()
    expect(within(tonight()).getByText(/can't be cancelled: check-in time .* has passed/i)).toBeInTheDocument()
    expect(within(tonight()).getByText('Confirmed')).toBeInTheDocument()
  })
})
