function formatNumber(value: number) {
  return value.toLocaleString("en-US");
}

/** Share of all visitors, capped at 100% (the form can include non-clickers). */
function percentOfVisitors(part: number, visitors: number) {
  if (!visitors) return 0;
  return Math.min(100, Math.round((part / visitors) * 100));
}

export function Funnel({
  visitors,
  cta,
  form,
}: {
  visitors: number;
  cta: number;
  form: number;
}) {
  const steps = [
    { label: "Visitors", value: visitors },
    { label: 'Clicked "Book a free call"', value: cta },
    { label: "Sent the form", value: form },
  ];
  const max = Math.max(1, visitors);

  return (
    <section className="ad-card ad-funnel">
      <h3 className="ad-card-title">Conversion funnel</h3>
      <div className="ad-funnel-steps">
        {steps.map((step) => {
          const width =
            step.value > 0
              ? Math.max(3, (Math.min(step.value, max) / max) * 100)
              : 0;
          return (
            <div key={step.label} className="ad-funnel-step">
              <div className="ad-funnel-row">
                <span className="ad-funnel-label">{step.label}</span>
                <span className="ad-funnel-value">
                  {formatNumber(step.value)}
                  <span className="ad-muted">
                    {" "}
                    · {percentOfVisitors(step.value, visitors)}% of visitors
                  </span>
                </span>
              </div>
              <div className="ad-funnel-bar" aria-hidden="true">
                <span style={{ width: `${width}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
