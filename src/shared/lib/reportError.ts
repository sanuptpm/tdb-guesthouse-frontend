/** Where a caught error happened, for whoever reads the report. */
export interface ErrorContext {
  /** Which error boundary caught it, e.g. 'page' or 'section:notices'. */
  boundary: string
  componentStack?: string | null
}

/**
 * The one place caught errors are reported. Today it logs to the console; in
 * production this is where an error-monitoring service (Sentry, etc.) would be
 * called, without touching any component.
 */
export function reportError(error: unknown, context: ErrorContext): void {
  console.error(`[error boundary: ${context.boundary}]`, error, context.componentStack ?? '')
}

/** True when a lazily loaded page's code could not be downloaded (offline, or a new deploy removed it). */
export function isChunkLoadError(error: unknown): boolean {
  if (!(error instanceof Error)) return false
  return (
    error.name === 'ChunkLoadError' ||
    /failed to fetch dynamically imported module|importing a module script failed|error loading dynamically imported module/i.test(
      error.message,
    )
  )
}
