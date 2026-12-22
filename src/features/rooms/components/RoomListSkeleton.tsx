import { Skeleton } from '@/shared/ui/Skeleton'

/** The shape of the room type cards while they load. */
export function RoomListSkeleton() {
  return (
    <div>
      <Skeleton className="mb-3 h-6 w-32" />
      <div className="grid gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex flex-col gap-3 rounded-2xl border-2 border-stone-200 bg-white p-4">
            <div className="flex justify-between">
              <Skeleton className="h-5 w-28" />
              <Skeleton className="h-4 w-4 rounded-full" />
            </div>
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-1.5 w-full rounded-full" />
            <div className="space-y-1.5 border-t border-stone-200 pt-2">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-3 w-36" />
              <Skeleton className="h-3 w-28" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
