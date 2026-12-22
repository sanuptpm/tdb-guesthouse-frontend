import { Component, type ComponentType, type ErrorInfo, type ReactNode } from 'react'
import { reportError } from '@/shared/lib/reportError'

export interface FallbackProps {
  error: Error
  /** Clear the error and render the children again. */
  reset: () => void
}

interface ErrorBoundaryProps {
  /** Names the boundary in error reports, e.g. 'page' or 'section:notices'. */
  name: string
  /** Rendered as a component (so it can use hooks) in place of crashed children. */
  fallback: ComponentType<FallbackProps>
  /** When any of these change (e.g. the URL), a shown error is cleared automatically. */
  resetKeys?: readonly unknown[]
  children: ReactNode
}

interface ErrorBoundaryState {
  error: Error | null
}

/**
 * Catches errors thrown while rendering its children and shows `fallback`
 * instead, so one broken part doesn't blank the whole screen. Every caught
 * error goes to reportError(). (React only supports this as a class component.)
 *
 * It doesn't catch errors in event handlers or async code: those are handled
 * where they happen (e.g. failed API calls show a message with Retry).
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null }

  static getDerivedStateFromError(thrown: unknown): ErrorBoundaryState {
    // Anything can be thrown; make it an Error so fallbacks can rely on it.
    return { error: thrown instanceof Error ? thrown : new Error(String(thrown)) }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    reportError(error, { boundary: this.props.name, componentStack: info.componentStack })
  }

  componentDidUpdate(previous: ErrorBoundaryProps) {
    if (this.state.error && changed(previous.resetKeys, this.props.resetKeys)) this.reset()
  }

  reset = () => {
    this.setState({ error: null })
  }

  render() {
    const { error } = this.state
    const Fallback = this.props.fallback
    return error ? <Fallback error={error} reset={this.reset} /> : this.props.children
  }
}

function changed(a: readonly unknown[] = [], b: readonly unknown[] = []): boolean {
  return a.length !== b.length || a.some((value, i) => !Object.is(value, b[i]))
}
