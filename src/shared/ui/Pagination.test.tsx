import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '@/test/render'
import { pageNumbers } from '@/shared/lib/pageNumbers'
import { Pagination } from './Pagination'

describe('pageNumbers', () => {
  it.each([
    [1, 1, [1]],
    [1, 3, [1, 2, 3]],
    [1, 10, [1, 2, null, 10]],
    [5, 10, [1, null, 4, 5, 6, null, 10]],
    [10, 10, [1, null, 9, 10]],
  ])('page %i of %i → %j', (page, count, expected) => {
    expect(pageNumbers(page, count)).toEqual(expected)
  })
})

describe('Pagination', () => {
  it('marks the current page and moves between pages by keyboard', async () => {
    const user = userEvent.setup()
    const onPageChange = vi.fn()
    renderWithProviders(<Pagination page={2} pageCount={3} onPageChange={onPageChange} label="Booking pages" />)

    const nav = screen.getByRole('navigation', { name: 'Booking pages' })
    expect(nav).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page')

    screen.getByRole('button', { name: 'Page 3' }).focus()
    await user.keyboard('{Enter}')
    expect(onPageChange).toHaveBeenLastCalledWith(3)
    await user.click(screen.getByRole('button', { name: /previous/i }))
    expect(onPageChange).toHaveBeenLastCalledWith(1)
  })

  it('disables Previous on the first page and Next on the last', () => {
    renderWithProviders(<Pagination page={1} pageCount={2} onPageChange={() => {}} label="Pages" />)
    expect(screen.getByRole('button', { name: /previous/i })).toBeDisabled()
    expect(screen.getByRole('button', { name: /next/i })).toBeEnabled()
  })

  it('renders nothing when everything fits on one page', () => {
    renderWithProviders(<Pagination page={1} pageCount={1} onPageChange={() => {}} label="Pages" />)
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
  })
})
