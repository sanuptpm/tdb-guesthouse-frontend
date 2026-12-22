import { screen } from '@testing-library/react'
import { renderWithProviders } from '@/test/render'
import { ErrorBoundary } from './ErrorBoundary'

function Broken(): never {
  throw new Error('boom')
}

describe('ErrorBoundary', () => {
  it('shows a message with a reload button instead of a blank page', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {}) // React logs the caught error
    renderWithProviders(
      <ErrorBoundary>
        <Broken />
      </ErrorBoundary>,
    )
    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong on this page.')
    expect(screen.getByRole('button', { name: 'Reload the page' })).toBeInTheDocument()
  })

  it('renders its children when nothing fails', () => {
    renderWithProviders(
      <ErrorBoundary>
        <p>Fine</p>
      </ErrorBoundary>,
    )
    expect(screen.getByText('Fine')).toBeInTheDocument()
  })
})
