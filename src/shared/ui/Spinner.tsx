/** Loading indicator with visible text, announced politely to screen readers. */
export function Spinner({ label }: { label: string }) {
  return (
    <p role="status" className="flex items-center gap-2 text-stone-600">
      <span
        aria-hidden="true"
        className="h-4 w-4 animate-spin rounded-full border-2 border-maroon-700 border-t-transparent"
      />
      {label}
    </p>
  )
}
