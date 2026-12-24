export default function Loading() {
  return (
    <main
      className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6"
      role="status"
      aria-label="Loading page"
      aria-busy="true"
    >
      <div className="animate-pulse space-y-8">
        <div className="space-y-3">
          <div className="h-10 w-2/3 rounded-lg bg-slate-200 sm:w-1/2" />
          <div className="h-5 w-1/2 rounded-lg bg-slate-200 sm:w-1/3" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="card space-y-3 p-5">
              <div className="h-32 rounded-xl bg-slate-200" />
              <div className="h-5 w-3/4 rounded bg-slate-200" />
              <div className="h-4 w-1/2 rounded bg-slate-200" />
              <div className="h-9 w-1/3 rounded-lg bg-slate-200" />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
