import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-7 w-40 rounded-2xl" />
        <Skeleton className="h-5 w-20 rounded-xl" />
      </div>
      <Skeleton className="h-3 w-full rounded-full" />
      <div className="rounded-3xl border-2 border-duo-gray p-6">
        <Skeleton className="mb-4 h-6 w-full rounded-xl" />
        <Skeleton className="mb-6 h-5 w-3/4 rounded-xl" />
        <div className="flex flex-col gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full rounded-2xl" />
          ))}
        </div>
      </div>
    </div>
  );
}
