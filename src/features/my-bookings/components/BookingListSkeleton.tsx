import { Skeleton } from '@/shared/ui/Skeleton'

/** The shape of a page of booking cards while it loads. */
export function BookingListSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-4 w-36" />
      <div className="space-y-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="rounded-2xl border border-l-4 border-stone-200 bg-white p-5">
            <div className="flex items-start justify-between">
              <Skeleton className="h-6 w-56" />
              <Skeleton className="h-7 w-24 rounded-full" />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-4">
              {[0, 1, 2, 3, 4, 5].map((j) => (
                <Skeleton key={j} className="h-4 w-full max-w-28" />
              ))}
            </div>
            <Skeleton className="mt-5 h-10 w-36 rounded-lg" />
          </div>
        ))}
      </div>
    </div>
  )
}
