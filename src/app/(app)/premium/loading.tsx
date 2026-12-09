import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-8">
      <div className="flex flex-col items-center gap-3 text-center">
        <Skeleton className="h-9 w-64 rounded-2xl" />
        <Skeleton className="h-4 w-80 rounded-xl" />
      </div>
      <div className="flex w-full flex-col gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-6 w-full rounded-xl" />
        ))}
      </div>
      <div className="w-full max-w-sm rounded-3xl border-2 border-duo-gray p-8">
        <div className="flex flex-col items-center gap-4">
          <Skeleton className="h-7 w-28 rounded-xl" />
          <Skeleton className="h-12 w-40 rounded-2xl" />
          <Skeleton className="h-4 w-52 rounded-xl" />
          <Skeleton className="h-12 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
