import { useT } from '@/shared/i18n'
import { pageNumbers } from '@/shared/lib/pageNumbers'

interface PaginationProps {
  page: number
  pageCount: number
  onPageChange: (page: number) => void
  /** Names the navigation landmark, e.g. "Booking pages", so several on a page can be told apart. */
  label: string
}

/**
 * Previous / numbered pages / Next. Native buttons, so it works by keyboard;
 * the current page is marked with aria-current. Hidden when there is one page.
 */
export function Pagination({ page, pageCount, onPageChange, label }: PaginationProps) {
  const t = useT()
  if (pageCount <= 1) return null

  const button =
    'min-w-10 rounded-lg border px-3 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50'
  return (
    <nav aria-label={label} className="flex flex-wrap items-center justify-center gap-2">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        className={`${button} border-stone-300 bg-white hover:enabled:border-maroon-700`}
      >
        <span aria-hidden="true">‹ </span>
        {t('previousPage')}
      </button>
      <ul className="flex flex-wrap gap-1">
        {pageNumbers(page, pageCount).map((n, i) =>
          n === null ? (
            <li key={`gap-${i}`} aria-hidden="true" className="px-1 py-2 text-stone-500">
              …
            </li>
          ) : (
            <li key={n}>
              <button
                type="button"
                aria-label={t('goToPage', { page: n })}
                aria-current={n === page ? 'page' : undefined}
                onClick={() => onPageChange(n)}
                className={`${button} ${
                  n === page
                    ? 'border-maroon-700 bg-maroon-700 text-white'
                    : 'border-stone-300 bg-white hover:border-maroon-700'
                }`}
              >
                {n}
              </button>
            </li>
          ),
        )}
      </ul>
      <button
        type="button"
        disabled={page >= pageCount}
        onClick={() => onPageChange(page + 1)}
        className={`${button} border-stone-300 bg-white hover:enabled:border-maroon-700`}
      >
        {t('nextPage')}
        <span aria-hidden="true"> ›</span>
      </button>
    </nav>
  )
}
