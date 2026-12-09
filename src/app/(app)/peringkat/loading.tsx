export default function Loading() {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-6">
      <div className="animate-pulse h-8 w-48 rounded-full bg-duo-gray mx-auto" />
      <div className="flex gap-2 animate-pulse">
        <div className="h-9 flex-1 rounded-xl bg-duo-gray" />
        <div className="h-9 flex-1 rounded-xl bg-duo-gray" />
      </div>
      {Array.from({ length: 10 }).map((_, i) => (
        <div key={i} className="animate-pulse flex items-center gap-3 rounded-2xl border-2 border-duo-gray px-4 py-3">
          <div className="h-6 w-6 rounded-full bg-duo-gray" />
          <div className="h-4 w-32 rounded-full bg-duo-gray" />
          <div className="ml-auto h-4 w-16 rounded-full bg-duo-gray" />
        </div>
      ))}
    </div>
  );
}
