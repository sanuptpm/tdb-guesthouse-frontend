import type { ReactNode } from 'react'

/** A grey placeholder shape. Pulses, unless the device asks for reduced motion. */
export function Skeleton({ className = '' }: { className?: string }) {
  return <span className={`block rounded-md bg-stone-200 motion-safe:animate-pulse ${className}`} />
}

interface LoadingPlaceholderProps {
  /** What is loading, for screen readers, e.g. "Loading rooms…". */
  label: string
  /**
   * Announce it (role="status"). Off for optional content the devotee didn't
   * ask for, which should load quietly.
   */
  announce?: boolean
  /** The skeleton shapes, roughly the size of the content to come. */
  children: ReactNode
}

/**
 * Stands in for content that is loading, at roughly its size, so the page
 * doesn't jump when the content arrives. Screen readers get the label, not the shapes.
 */
export function LoadingPlaceholder({ label, announce = true, children }: LoadingPlaceholderProps) {
  return (
    <div role={announce ? 'status' : undefined}>
      <span className="sr-only">{label}</span>
      <div aria-hidden="true">{children}</div>
    </div>
  )
}
