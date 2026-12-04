export function ListSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="読み込み中">
      <div className="h-6 w-48 animate-pulse rounded bg-muted" />
      <div className="grid gap-2.5 lg:grid-cols-2">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex gap-3 rounded-xl border p-2.5">
            <div className="size-24 animate-pulse rounded-lg bg-muted sm:size-32" />
            <div className="flex-1 space-y-2 py-1">
              <div className="h-4 w-1/3 animate-pulse rounded bg-muted" />
              <div className="h-5 w-2/3 animate-pulse rounded bg-muted" />
              <div className="h-4 w-1/4 animate-pulse rounded bg-muted" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
