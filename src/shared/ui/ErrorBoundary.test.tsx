import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import * as reporting from '@/shared/lib/reportError'
import { ErrorBoundary, type FallbackProps } from './ErrorBoundary'

function Fallback({ error, reset }: FallbackProps) {
  return (
    <div role="alert">
      <p>Caught: {error.message}</p>
      <button onClick={reset}>Try again</button>
    </div>
  )
}

let shouldThrow = true
function Flaky({ thing = new Error('boom') }: { thing?: unknown }) {
  if (shouldThrow) throw thing
  return <p>Working</p>
}

beforeEach(() => {
  shouldThrow = true
  vi.spyOn(console, 'error').mockImplementation(() => {}) // React and reportError log caught errors
})

describe('ErrorBoundary', () => {
  it('shows the fallback instead of the crashed children, and reports the error', () => {
    const report = vi.spyOn(reporting, 'reportError')
    render(
      <ErrorBoundary name="test" fallback={Fallback}>
        <Flaky />
      </ErrorBoundary>,
    )
    expect(screen.getByRole('alert')).toHaveTextContent('Caught: boom')
    expect(report).toHaveBeenCalledWith(expect.objectContaining({ message: 'boom' }), expect.objectContaining({ boundary: 'test' }))
  })

  it('renders the children again after Try again', async () => {
    const user = userEvent.setup()
    render(
      <ErrorBoundary name="test" fallback={Fallback}>
        <Flaky />
      </ErrorBoundary>,
    )
    shouldThrow = false
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(screen.getByText('Working')).toBeInTheDocument()
  })

  it('clears the error by itself when a reset key changes', async () => {
    const user = userEvent.setup()
    function Harness() {
      const [key, setKey] = useState(1)
      return (
        <>
          <button onClick={() => setKey(2)}>Change key</button>
          <ErrorBoundary name="test" fallback={Fallback} resetKeys={[key]}>
            <Flaky />
          </ErrorBoundary>
        </>
      )
    }
    render(<Harness />)
    expect(screen.getByRole('alert')).toBeInTheDocument()
    shouldThrow = false
    await user.click(screen.getByRole('button', { name: 'Change key' }))
    expect(screen.getByText('Working')).toBeInTheDocument()
  })

  it('turns a thrown non-Error into an Error for the fallback', () => {
    render(
      <ErrorBoundary name="test" fallback={Fallback}>
        <Flaky thing="just a string" />
      </ErrorBoundary>,
    )
    expect(screen.getByRole('alert')).toHaveTextContent('Caught: just a string')
  })
})
