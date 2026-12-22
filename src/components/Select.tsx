import type { SelectHTMLAttributes } from 'react'

/**
 * Native <select> (keeps keyboard and screen reader support) with the browser's
 * arrow replaced by a consistent chevron that has room on the right.
 */
export function Select({ className = '', children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative mt-1">
      <select
        {...props}
        className={`block w-full appearance-none rounded border border-gray-400 bg-white py-2 pr-10 pl-3 focus:border-orange-700 focus:ring-2 focus:ring-orange-700 focus:outline-none disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-600 ${className}`}
      >
        {children}
      </select>
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        fill="currentColor"
        className="pointer-events-none absolute top-1/2 right-3 h-5 w-5 -translate-y-1/2 text-gray-600"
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
