import { useT } from '@/shared/i18n'
import { isChunkLoadError } from '@/shared/lib/reportError'
import type { FallbackProps } from '@/shared/ui/ErrorBoundary'

/**
 * Shown in place of a page that crashed. The header and navigation stay, so the
 * devotee can go to another page (which clears this), try again, or reload.
 */
export function PageErrorFallback({ error, reset }: FallbackProps) {
  const t = useT()
  // A page whose code didn't download can't be retried in place (React keeps the
  // failed import), so only a reload helps.
  const chunkFailed = isChunkLoadError(error)
  return (
    <div role="alert" className="rounded-2xl border border-red-300 bg-red-50 p-6 text-red-900">
      <h2 className="text-lg font-bold">{chunkFailed ? t('pageLoadFailed') : t('pageCrashed')}</h2>
      <p className="mt-1 text-sm">{chunkFailed ? t('pageLoadFailedHint') : t('pageCrashedHint')}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {!chunkFailed && (
          <button
            type="button"
            onClick={reset}
            className="rounded-lg bg-maroon-700 px-4 py-2 font-semibold text-white hover:bg-maroon-800"
          >
            {t('tryAgain')}
          </button>
        )}
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-lg border border-maroon-700 bg-white px-4 py-2 font-semibold text-maroon-800 hover:bg-maroon-50"
        >
          {t('reloadPage')}
        </button>
      </div>
    </div>
  )
}
