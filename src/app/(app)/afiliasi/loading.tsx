import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-6">
      <Skeleton className="h-16 w-16 rounded-full" />
      <Skeleton className="h-8 w-48 rounded-2xl" />
      <Skeleton className="h-4 w-72 rounded-xl" />
      <div className="grid w-full grid-cols-2 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-2xl border-2 border-duo-gray p-4">
            <Skeleton className="mb-2 h-4 w-20 rounded-xl" />
            <Skeleton className="h-7 w-24 rounded-xl" />
          </div>
        ))}
      </div>
      <Skeleton className="h-12 w-full rounded-2xl" />
    </div>
  );
}
