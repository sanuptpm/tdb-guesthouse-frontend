import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '@/test/render'
import App from '../App'
import { RootErrorFallback } from './RootErrorFallback'

// What the My bookings page does in each test: crash, fail to download, or work.
const page = vi.hoisted(() => ({ mode: 'crash' as 'crash' | 'chunk' | 'ok' }))
vi.mock('@/pages/MyBookingsPage', () => ({
  default: function MyBookingsPage() {
    if (page.mode === 'crash') throw new Error('boom')
    if (page.mode === 'chunk') throw new TypeError('Failed to fetch dynamically imported module: /assets/MyBookingsPage.js')
    return <h2>My bookings page</h2>
  },
}))

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

describe('Page error boundary', () => {
  it('keeps the header usable when a page crashes, and another page clears the error', async () => {
    page.mode = 'crash'
    const user = userEvent.setup()
    renderWithProviders(<App />, { route: '/bookings' })

    expect(await screen.findByRole('heading', { name: 'Something went wrong on this page.' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Book a room' }))
    expect(await screen.findByLabelText('Guest house')).toBeInTheDocument()
    expect(screen.queryByText('Something went wrong on this page.')).not.toBeInTheDocument()
  })

  it('Try again renders the page again', async () => {
    page.mode = 'crash'
    const user = userEvent.setup()
    renderWithProviders(<App />, { route: '/bookings' })
    await screen.findByRole('heading', { name: 'Something went wrong on this page.' })

    page.mode = 'ok'
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('heading', { name: 'My bookings page' })).toBeInTheDocument()
  })

  it("explains a page that couldn't be downloaded, and offers only a reload", async () => {
    page.mode = 'chunk'
    renderWithProviders(<App />, { route: '/bookings' })
    expect(await screen.findByRole('heading', { name: "This page couldn't be loaded." })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reload the page' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument()
  })

  it('follows the chosen language', async () => {
    page.mode = 'crash'
    localStorage.setItem('tdb.language', 'ml')
    renderWithProviders(<App />, { route: '/bookings' })
    expect(await screen.findByRole('heading', { name: 'ഈ പേജിൽ എന്തോ പിശക് സംഭവിച്ചു.' })).toBeInTheDocument()
  })
})

describe('Root error fallback', () => {
  it('works with nothing else available, in both languages', () => {
    render(<RootErrorFallback />) // no store, router or i18n
    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong.')
    expect(screen.getByText('എന്തോ പിശക് സംഭവിച്ചു.')).toHaveAttribute('lang', 'ml')
    expect(screen.getByRole('button', { name: /reload/i })).toBeInTheDocument()
  })
})
