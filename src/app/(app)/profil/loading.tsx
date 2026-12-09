export default function Loading() {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-6">
      <div className="animate-pulse flex flex-col items-center gap-3 py-6">
        <div className="h-16 w-16 rounded-full bg-duo-gray" />
        <div className="h-6 w-40 rounded-full bg-duo-gray" />
        <div className="h-4 w-24 rounded-full bg-duo-gray" />
      </div>
      <div className="grid grid-cols-3 gap-3 animate-pulse">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="rounded-2xl border-2 border-duo-gray p-4">
            <div className="h-8 w-12 rounded-full bg-duo-gray mx-auto" />
            <div className="mt-2 h-3 w-full rounded-full bg-duo-gray" />
          </div>
        ))}
      </div>
    </div>
  );
}
