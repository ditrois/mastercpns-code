import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 py-4">
      <Skeleton className="h-8 w-48 rounded-2xl" />
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="flex flex-col gap-3 rounded-3xl border-2 border-duo-gray p-5"
        >
          <Skeleton className="h-4 w-1/3 rounded-xl" />
          <Skeleton className="h-5 w-2/3 rounded-xl" />
          <div className="flex gap-2 pt-1">
            <Skeleton className="h-9 w-24 rounded-2xl" />
            <Skeleton className="h-9 w-24 rounded-2xl" />
          </div>
        </div>
      ))}
    </div>
  );
}
