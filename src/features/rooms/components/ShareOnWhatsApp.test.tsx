import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { upcomingNights } from '@/shared/lib/time'
import { renderWithProviders } from '@/test/render'
import { BOOKING_WINDOW_NIGHTS } from '../model/availability'
import { RoomSearch } from './RoomSearch'

const nights = upcomingNights(BOOKING_WINDOW_NIGHTS)

function sharedText(link: HTMLElement) {
  const url = new URL(link.getAttribute('href')!)
  expect(url.origin + url.pathname).toBe('https://wa.me/')
  return url.searchParams.get('text')!
}

describe('Share on WhatsApp', () => {
  it('is not offered before a guest house is chosen', async () => {
    renderWithProviders(<RoomSearch />)
    await waitFor(() => expect(screen.getByLabelText('Guest house')).toBeEnabled())
    expect(screen.queryByRole('link', { name: /share on whatsapp/i })).not.toBeInTheDocument()
  })

  it('shares a message with the link to the chosen guest house and night', async () => {
    renderWithProviders(<RoomSearch />, { route: `/?house=pamba&night=${nights[2]}` })

    const link = await screen.findByRole('link', { name: 'Share on WhatsApp (opens in a new tab)' })
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'))

    const text = sharedText(link)
    expect(text).toMatch(/^Rooms at Pamba Guest House for the night of /)
    expect(text).toContain(`${window.location.origin}/?house=pamba&night=${nights[2]}`)
  })

  it('follows the selection', async () => {
    const user = userEvent.setup()
    renderWithProviders(<RoomSearch />, { route: `/?house=pamba&night=${nights[2]}` })
    await screen.findByRole('link', { name: /share on whatsapp/i })

    await user.selectOptions(screen.getByLabelText('Guest house'), 'ettumanoor')
    await user.selectOptions(screen.getByLabelText('Night'), nights[4])

    const text = sharedText(screen.getByRole('link', { name: /share on whatsapp/i }))
    expect(text).toContain('Ettumanoor Guest House')
    expect(text).toContain(`/?house=ettumanoor&night=${nights[4]}`)
  })

  it('is not offered for an unknown guest house', async () => {
    renderWithProviders(<RoomSearch />, { route: `/?house=nowhere&night=${nights[1]}` })
    await screen.findByText(/couldn't find the guest house/i)
    expect(screen.queryByRole('link', { name: /share on whatsapp/i })).not.toBeInTheDocument()
  })
})
