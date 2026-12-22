import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '@/test/render'
import BookRoomPage from './BookRoomPage'

// Make the Notices panel crash; everything else is real.
vi.mock('@/features/guest-house-info', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/features/guest-house-info')>()),
  Notices: function Notices(): never {
    throw new Error('notices broke')
  },
}))

describe('Section error boundaries on the booking page', () => {
  it('a crash in the notices panel leaves booking working', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup()
    renderWithProviders(<BookRoomPage />)

    const fallback = screen.getByRole('alert')
    expect(fallback).toHaveTextContent("Notices couldn't be shown.")
    expect(within(fallback).getByRole('button', { name: 'Try again: Notices' })).toBeInTheDocument()

    const house = screen.getByLabelText('Guest house')
    await waitFor(() => expect(house).toBeEnabled())
    await user.selectOptions(house, 'ettumanoor')
    expect(await screen.findByRole('radio', { name: /double room/i })).toBeInTheDocument()
  })
})
