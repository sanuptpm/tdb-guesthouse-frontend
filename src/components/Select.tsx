import type { SelectHTMLAttributes } from 'react'

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  /** `light` for the page, `dark` for the maroon header. */
  tone?: 'light' | 'dark'
}

const TONES = {
  light: {
    select:
      'w-full border-stone-300 bg-white py-2.5 text-stone-900 shadow-sm hover:border-maroon-700 disabled:cursor-not-allowed disabled:bg-stone-100 disabled:text-stone-600',
    chevron: 'text-maroon-700',
  },
  dark: {
    // The open option list stays dark-on-white on every platform.
    select: 'border-white/40 bg-white/10 py-1.5 text-white backdrop-blur hover:bg-white/20 [&>option]:bg-white [&>option]:text-gray-900',
    chevron: 'text-white',
  },
} as const

/**
 * Native <select> (keeps keyboard and screen reader support) with the browser's
 * arrow replaced by one consistent chevron, used for every dropdown in the app.
 * Focus uses the app-wide :focus-visible outline from index.css.
 */
export function Select({ tone = 'light', className = '', children, ...props }: SelectProps) {
  const styles = TONES[tone]
  return (
    <div className={`relative ${tone === 'light' ? 'w-full' : 'inline-block'} ${className}`}>
      <select {...props} className={`block appearance-none rounded-lg border pr-10 pl-3 ${styles.select}`}>
        {children}
      </select>
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        fill="currentColor"
        className={`pointer-events-none absolute top-1/2 right-3 h-5 w-5 -translate-y-1/2 ${styles.chevron}`}
      >
        <path
          fillRule="evenodd"
          d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.17l3.71-3.94a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06z"
          clipRule="evenodd"
        />
      </svg>
    </div>
  )
}
