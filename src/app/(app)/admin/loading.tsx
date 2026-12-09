import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
      <Skeleton className="h-9 w-48 rounded-2xl" />
      <div className="grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="rounded-2xl border-2 border-duo-gray p-4">
            <Skeleton className="mb-2 h-4 w-24 rounded-xl" />
            <Skeleton className="h-8 w-16 rounded-xl" />
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 rounded-xl border-2 border-duo-gray px-4 py-3">
            <Skeleton className="h-4 w-32 rounded-xl" />
            <Skeleton className="ml-auto h-4 w-24 rounded-xl" />
            <Skeleton className="h-8 w-16 rounded-xl" />
          </div>
        ))}
      </div>
    </div>
  );
}
