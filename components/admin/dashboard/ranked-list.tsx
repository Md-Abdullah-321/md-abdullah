export interface RankedItem {
  key?: string;
  label: string;
  value: number;
  detail?: string;
}

function formatNumber(value: number) {
  return value.toLocaleString("en-US");
}

export function RankedList({
  title,
  items,
  empty = "No data yet.",
}: {
  title: string;
  items: RankedItem[];
  empty?: string;
}) {
  const max = Math.max(1, ...items.map((item) => item.value));

  return (
    <section className="rounded-lg border border-border bg-card p-5">
      <h3 className="text-sm font-semibold">{title}</h3>
      {items.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {items.map((item) => {
            const width = item.value > 0 ? Math.max(2, (item.value / max) * 100) : 0;
            return (
              <li key={item.key ?? item.label}>
                <div className="mb-1 flex items-baseline justify-between gap-3">
                  <span
                    className="min-w-0 truncate text-sm"
                    title={item.label}
                  >
                    {item.label}
                  </span>
                  <span className="shrink-0 text-sm font-medium tabular-nums">
                    {formatNumber(item.value)}
                    {item.detail && (
                      <span className="font-normal text-muted-foreground">
                        {" "}
                        · {item.detail}
                      </span>
                    )}
                  </span>
                </div>
                <div
                  className="h-1.5 overflow-hidden rounded-full bg-muted"
                  aria-hidden="true"
                >
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${width}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
