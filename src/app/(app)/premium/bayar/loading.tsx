import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-6">
      <Skeleton className="h-8 w-64 rounded-2xl" />
      <Skeleton className="h-4 w-80 rounded-xl" />
      <Skeleton className="h-[511px] w-[360px] rounded-2xl" />
      <div className="flex w-full flex-col gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-4 w-full rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-12 w-full rounded-2xl" />
    </div>
  );
}
