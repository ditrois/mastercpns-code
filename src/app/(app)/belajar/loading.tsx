import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex w-full max-w-xl flex-col gap-4">
        {/* Load more above placeholder */}
        <Skeleton className="h-12 w-full rounded-2xl" />

        {Array.from({ length: 10 }).map((_, i) => (
          <div
            key={i}
            className="animate-pulse rounded-2xl border-2 border-duo-gray p-5"
          >
            <Skeleton className="mb-3 h-5 w-1/3 rounded-xl" />
            <Skeleton className="mb-1 h-4 w-2/3 rounded-xl" />
            <div className="mt-4 flex gap-3">
              {Array.from({ length: 3 }).map((_, j) => (
                <Skeleton key={j} className="h-12 w-12 rounded-2xl" />
              ))}
            </div>
          </div>
        ))}

        {/* Load more below placeholder */}
        <Skeleton className="h-12 w-full rounded-2xl" />
      </div>
    </div>
  );
}
