import { Skeleton } from '@/shared/ui/Skeleton'

/** The shape of the guest house information while it loads. */
export function GuestHouseInfoSkeleton() {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-4/5" />
      </div>
      <Skeleton className="h-4 w-48" />
      <div className="space-y-2">
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-4 w-52" />
        <Skeleton className="h-4 w-52" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-4 w-full" />
      </div>
      <Skeleton className="h-11 w-full rounded-lg" />
    </div>
  )
}

/** The shape of a page of notices while it loads. */
export function NoticesSkeleton() {
  return (
    <div className="space-y-3">
      <Skeleton className="h-3 w-28" />
      {[0, 1, 2].map((i) => (
        <div key={i} className="space-y-2 rounded-xl border-l-4 border-stone-200 bg-stone-50 p-3">
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-3.5 w-full" />
          <Skeleton className="h-3.5 w-2/3" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      ))}
    </div>
  )
}
