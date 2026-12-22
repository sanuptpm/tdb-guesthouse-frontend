import { useT } from '@/shared/i18n'
import type { FallbackProps } from './ErrorBoundary'

/** A small in-place message for one part of a page; the rest of the page keeps working. */
export function SectionErrorFallback({ reset, section }: FallbackProps & { section: string }) {
  const t = useT()
  return (
    <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
      <p className="font-semibold">{t('sectionCrashed', { section })}</p>
      <button type="button" onClick={reset} className="mt-2 font-medium underline">
        {t('tryAgain')}
        <span className="sr-only">: {section}</span>
      </button>
    </div>
  )
}
