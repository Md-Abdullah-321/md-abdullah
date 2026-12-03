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
    <div className="ad-chart">
      <div className="ad-legend" aria-hidden="true">
        <span className="ad-legend-item">
          <span className="ad-legend-swatch ad-legend-visitors" />
          Visitors
        </span>
        <span className="ad-legend-item">
          <span className="ad-legend-swatch ad-legend-pageviews" />
          Page views
        </span>
      </div>

      <svg
        className="ad-chart-svg"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="Visitors and page views per day"
      >
        <defs>
          <linearGradient id="ad-visitors-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3ddc84" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#3ddc84" stopOpacity="0" />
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
                className="ad-grid-line"
              />
              <text
                x={PAD.left - 8}
                y={gy + 4}
                textAnchor="end"
                className="ad-axis-label"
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
            className="ad-chart-empty-text"
          >
            No visits recorded yet
          </text>
        ) : (
          <>
            <path d={areaPath} fill="url(#ad-visitors-fill)" />
            <path d={`M ${visitorLine}`} className="ad-line-visitors" />
            <path d={`M ${pvLine}`} className="ad-line-pageviews" />

            {visitorPoints.length > 0 && (
              <circle
                cx={visitorPoints[visitorPoints.length - 1].cx}
                cy={visitorPoints[visitorPoints.length - 1].cy}
                r={4}
                className="ad-line-dot"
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
            className="ad-axis-label"
          >
            {formatDay(series[index].day)}
          </text>
        ))}
      </svg>

      <table className="sr-only">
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
  );
}
