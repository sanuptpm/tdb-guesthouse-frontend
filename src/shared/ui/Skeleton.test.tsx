import { render, screen } from '@testing-library/react'
import { LoadingPlaceholder, Skeleton } from './Skeleton'

describe('LoadingPlaceholder', () => {
  it('announces what is loading and hides the shapes from screen readers', () => {
    const { container } = render(
      <LoadingPlaceholder label="Loading rooms…">
        <Skeleton className="h-4" />
      </LoadingPlaceholder>,
    )
    expect(screen.getByRole('status')).toHaveTextContent('Loading rooms…')
    expect(container.querySelector('[aria-hidden="true"]')).toContainElement(container.querySelector('.bg-stone-200'))
  })

  it('stays quiet for optional content', () => {
    render(
      <LoadingPlaceholder label="Loading notices…" announce={false}>
        <Skeleton />
      </LoadingPlaceholder>,
    )
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(screen.getByText('Loading notices…')).toBeInTheDocument() // still there for screen reader browsing
  })

  it('only pulses when the device allows motion', () => {
    const { container } = render(<Skeleton />)
    expect(container.firstChild).toHaveClass('motion-safe:animate-pulse')
    expect(container.firstChild).not.toHaveClass('animate-pulse')
  })
})
