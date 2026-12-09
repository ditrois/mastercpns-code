import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-6">
      <Skeleton className="h-16 w-16 rounded-full" />
      <Skeleton className="h-8 w-64 rounded-2xl" />
      <Skeleton className="h-4 w-72 rounded-xl" />
      <div className="w-full rounded-2xl border-2 border-duo-gray p-5">
        <div className="flex flex-col items-center gap-3">
          <Skeleton className="h-4 w-40 rounded-xl" />
          <Skeleton className="h-12 w-48 rounded-2xl" />
        </div>
      </div>
      <Skeleton className="h-12 w-full rounded-2xl" />
    </div>
  );
}
