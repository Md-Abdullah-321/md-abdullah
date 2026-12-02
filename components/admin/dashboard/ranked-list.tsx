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
    <section className="ad-card ad-rank">
      <h3 className="ad-card-title">{title}</h3>
      {items.length === 0 ? (
        <p className="ad-empty">{empty}</p>
      ) : (
        <ul className="ad-rank-list">
          {items.map((item) => {
            const width = item.value > 0 ? Math.max(2, (item.value / max) * 100) : 0;
            return (
              <li key={item.key ?? item.label} className="ad-rank-item">
                <div className="ad-rank-row">
                  <span className="ad-rank-label" title={item.label}>
                    {item.label}
                  </span>
                  <span className="ad-rank-value">
                    {formatNumber(item.value)}
                    {item.detail && (
                      <span className="ad-rank-detail"> · {item.detail}</span>
                    )}
                  </span>
                </div>
                <div className="ad-bar" aria-hidden="true">
                  <span style={{ width: `${width}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
