import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-8">
      <Skeleton className="h-9 w-56 rounded-2xl" />
      <Skeleton className="h-4 w-72 rounded-xl" />
      <div className="w-full flex flex-col gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex gap-4 rounded-3xl border-2 border-duo-gray p-5">
            <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-5 w-36 rounded-xl" />
              <Skeleton className="h-4 w-full rounded-xl" />
              <Skeleton className="h-4 w-3/4 rounded-xl" />
            </div>
          </div>
        ))}
      </div>
      <Skeleton className="h-14 w-48 rounded-2xl" />
    </div>
  );
}
