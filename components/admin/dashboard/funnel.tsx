function formatNumber(value: number) {
  return value.toLocaleString("en-US");
}

function percentOf(part: number, whole: number) {
  if (!whole) return 0;
  return Math.round((part / whole) * 100);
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
    { label: "Visitors", value: visitors, previous: visitors },
    { label: 'Clicked "Book a free call"', value: cta, previous: visitors },
    { label: "Sent the form", value: form, previous: cta },
  ];
  const max = Math.max(1, visitors);

  return (
    <section className="ad-card ad-funnel">
      <h3 className="ad-card-title">Conversion funnel</h3>
      <div className="ad-funnel-steps">
        {steps.map((step, index) => {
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
                    · {percentOf(step.value, visitors)}% of visitors
                  </span>
                </span>
              </div>
              <div className="ad-funnel-bar" aria-hidden="true">
                <span style={{ width: `${width}%` }} />
              </div>
              {index > 0 && (
                <p className="ad-funnel-note">
                  {percentOf(step.value, step.previous)}% of the previous step
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
