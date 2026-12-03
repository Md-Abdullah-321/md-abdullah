import type { AnalyticsDay } from "@/lib/analytics/summary";

const WIDTH = 800;
const HEIGHT = 260;
const PAD = { top: 20, right: 16, bottom: 34, left: 44 };

function formatDay(day: string) {
  const date = new Date(`${day}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return day;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

function formatNumber(value: number) {
  return value.toLocaleString("en-US");
}

export function TrendChart({ series }: { series: AnalyticsDay[] }) {
  const innerW = WIDTH - PAD.left - PAD.right;
  const innerH = HEIGHT - PAD.top - PAD.bottom;
  const baseline = PAD.top + innerH;
  const n = series.length;

  const maxValue = Math.max(
    1,
    ...series.map((day) => Math.max(day.visitors, day.pageviews)),
  );
  const allZero =
    n === 0 ||
    series.every((day) => day.visitors === 0 && day.pageviews === 0);

  const x = (index: number) =>
    PAD.left + (n <= 1 ? innerW / 2 : (index / (n - 1)) * innerW);
  const y = (value: number) =>
    PAD.top + innerH - (value / maxValue) * innerH;

  const visitorPoints = series.map((day, index) => ({
    cx: x(index),
    cy: y(day.visitors),
  }));
  const pvPoints = series.map((day, index) => ({
    cx: x(index),
    cy: y(day.pageviews),
  }));

  const visitorLine = visitorPoints
    .map((point) => `${point.cx},${point.cy}`)
    .join(" L ");
  const pvLine = pvPoints.map((point) => `${point.cx},${point.cy}`).join(" L ");

  const areaPath =
    n > 0
      ? `M ${x(0)} ${baseline} L ${visitorLine} L ${x(n - 1)} ${baseline} Z`
      : "";

  const labelIndices =
    n <= 1 ? [0] : [0, Math.floor((n - 1) / 2), n - 1];
  const uniqueLabels = [...new Set(labelIndices)].filter(
    (index) => index >= 0 && index < n,
  );

  const gridValues = [0, 0.5, 1];

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-4" aria-hidden="true">
        <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
          <span className="h-2 w-2 rounded-full bg-primary" />
          Visitors
        </span>
        <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
          <span className="h-2 w-2 rounded-full bg-muted-foreground" />
          Page views
        </span>
      </div>

      <svg
        className="block h-auto w-full"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="Visitors and page views per day"
      >
        <defs>
          <linearGradient id="trend-visitors-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.12" />
            <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
          </linearGradient>
        </defs>

        {gridValues.map((fraction) => {
          const gy = PAD.top + innerH - fraction * innerH;
          const tick = maxValue * fraction;
          const label = Number.isInteger(tick)
            ? tick
            : Math.round(tick * 10) / 10;
          return (
            <g key={fraction}>
              <line
                x1={PAD.left}
                x2={WIDTH - PAD.right}
                y1={gy}
                y2={gy}
                className="stroke-border"
                strokeWidth={1}
              />
              <text
                x={PAD.left - 8}
                y={gy + 4}
                textAnchor="end"
                className="fill-muted-foreground text-xs"
              >
                {formatNumber(label)}
              </text>
            </g>
          );
        })}

        {allZero ? (
          <text
            x={WIDTH / 2}
            y={HEIGHT / 2}
            textAnchor="middle"
            className="fill-muted-foreground text-sm"
          >
            No visits recorded yet
          </text>
        ) : (
          <>
            <path d={areaPath} fill="url(#trend-visitors-fill)" />
            <path
              d={`M ${visitorLine}`}
              fill="none"
              className="stroke-primary"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={`M ${pvLine}`}
              fill="none"
              className="stroke-muted-foreground"
              strokeWidth={1.8}
              strokeDasharray="4 5"
              strokeLinejoin="round"
            />

            {visitorPoints.length > 0 && (
              <circle
                cx={visitorPoints[visitorPoints.length - 1].cx}
                cy={visitorPoints[visitorPoints.length - 1].cy}
                r={4}
                className="fill-primary stroke-card"
                strokeWidth={2}
              />
            )}
          </>
        )}

        {uniqueLabels.map((index) => (
          <text
            key={index}
            x={x(index)}
            y={HEIGHT - 8}
            textAnchor={
              index === 0
                ? "start"
                : index === n - 1
                  ? "end"
                  : "middle"
            }
            className="fill-muted-foreground text-xs"
          >
            {formatDay(series[index].day)}
          </text>
        ))}
      </svg>

      <div className="sr-only">
        <table>
        <caption>Visitors and page views per day (Asia/Dhaka days)</caption>
        <thead>
          <tr>
            <th scope="col">Day</th>
            <th scope="col">Visitors</th>
            <th scope="col">Page views</th>
          </tr>
        </thead>
        <tbody>
          {series.map((day) => (
            <tr key={day.day}>
              <th scope="row">{day.day}</th>
              <td>{day.visitors}</td>
              <td>{day.pageviews}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </div>
  );
}
