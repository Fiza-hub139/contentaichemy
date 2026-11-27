export function OutputSkeleton() {
  const bar = "animate-pulse rounded bg-zinc-200";
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Generating content">
      <div className="flex gap-2">
        {[120, 90, 110].map((w, i) => (
          <div key={i} className={`${bar} h-7`} style={{ width: w }} />
        ))}
      </div>
      <div className="flex gap-4 border-b border-zinc-200 pb-3">
        {[110, 90, 80, 120, 100].map((w, i) => (
          <div key={i} className={`${bar} h-4`} style={{ width: w }} />
        ))}
      </div>
      {[0, 1, 2].map((i) => (
        <div key={i} className="rounded-xl border border-zinc-200 bg-white p-4 shadow-card">
          <div className={`${bar} mb-4 h-4 w-24`} />
          <div className="space-y-2.5">
            <div className={`${bar} h-3 w-full`} />
            <div className={`${bar} h-3 w-11/12`} />
            <div className={`${bar} h-3 w-2/3`} />
          </div>
        </div>
      ))}
    </div>
  );
}
