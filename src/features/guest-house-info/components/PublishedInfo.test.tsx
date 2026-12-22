import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event'
import { db } from '@/api/db'
import { upcomingNights } from '@/shared/lib/time'
import { setLanguage } from '@/shared/i18n/settingsSlice'
import { renderWithProviders } from '@/test/render'
import { BOOKING_WINDOW_NIGHTS } from '@/features/rooms/model/availability'
import { RoomSearch } from '@/features/rooms/components/RoomSearch'

const nights = upcomingNights(BOOKING_WINDOW_NIGHTS)

async function choose(user: UserEvent, guestHouseId: string, night: string) {
  const houseSelect = screen.getByLabelText('Guest house')
  await waitFor(() => expect(houseSelect).toBeEnabled())
  await user.selectOptions(houseSelect, guestHouseId)
  await user.selectOptions(screen.getByLabelText('Night'), night)
}

describe('Published room and temple information', () => {
  it('shows notices, with an important one marked', async () => {
    renderWithProviders(<RoomSearch />)
    const notices = screen.getByRole('region', { name: 'Notices' })
    expect(await within(notices).findByRole('heading', { name: 'Heavy rush expected at Pamba' })).toBeInTheDocument()
    expect(within(notices).getByText('Important')).toBeInTheDocument()
    expect(within(notices).getByText(/All guest houses/)).toBeInTheDocument()
  })

  it("shows the selected guest house's temple, darshan timings, dress code and rules", async () => {
    const user = userEvent.setup()
    renderWithProviders(<RoomSearch />)
    await choose(user, 'ettumanoor', nights[1])

    const panel = screen.getByRole('region', { name: 'About Ettumanoor Guest House' })
    expect(await within(panel).findByText('Ettumanoor Mahadeva Temple')).toBeInTheDocument()
    expect(within(panel).getByText(/4:00\s?am – 12:00\s?pm/i)).toBeInTheDocument()
    expect(within(panel).getByRole('heading', { name: 'Dress code' })).toBeInTheDocument()
    expect(within(panel).getByText('House rules')).toBeInTheDocument()
  })

  it('shows what each room type offers on its card', async () => {
    const user = userEvent.setup()
    renderWithProviders(<RoomSearch />)
    await choose(user, 'sannidhanam', nights[1])

    const family = (await screen.findByRole('radio', { name: /family room/i })).closest('label')
    await waitFor(() => expect(family).toHaveTextContent('Sleeps 4'))
    expect(family).toHaveTextContent('Air-conditioned')
  })

  it('switches published content to Malayalam with the interface', async () => {
    const user = userEvent.setup()
    const { store } = renderWithProviders(<RoomSearch />)
    await choose(user, 'ettumanoor', nights[1])
    await screen.findByText('Ettumanoor Mahadeva Temple')

    act(() => {
      store.dispatch(setLanguage('ml'))
    })
    expect(screen.getByText('ഏറ്റുമാനൂർ മഹാദേവ ക്ഷേത്രം')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'വസ്ത്രധാരണം' })).toBeInTheDocument()
    expect(screen.queryByText('Ettumanoor Mahadeva Temple')).not.toBeInTheDocument()
  })

  it('still lets the devotee book when the information fails to load', async () => {
    db.guestHouseInfo = db.guestHouseInfo.filter((info) => info.guestHouseId !== 'sannidhanam')
    const user = userEvent.setup()
    renderWithProviders(<RoomSearch />)
    await choose(user, 'sannidhanam', nights[1])

    expect(await screen.findByText(/couldn't load guest house information/i)).toBeInTheDocument()
    // Quiet failure: no alert interrupts the booking flow.
    for (const alert of screen.queryAllByRole('alert')) expect(alert).toBeEmptyDOMElement()

    await user.click(await screen.findByRole('radio', { name: /double room/i }))
    await user.type(screen.getByLabelText('Name'), 'Arjun Menon')
    await user.type(screen.getByLabelText('Phone number'), '9123456789')
    await user.click(screen.getByRole('button', { name: 'Book' }))
    expect(await screen.findByRole('heading', { name: /booking confirmed/i })).toBeInTheDocument()
  })
})
