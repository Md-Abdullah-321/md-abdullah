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
    <div className="rounded-lg border border-border bg-card p-5">
      <h3 className="text-sm font-semibold">Conversion funnel</h3>
      <div className="mt-4 space-y-4">
        {steps.map((step) => {
          const width =
            step.value > 0
              ? Math.max(3, (Math.min(step.value, max) / max) * 100)
              : 0;
          return (
            <div key={step.label}>
              <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <span className="text-sm font-medium">{step.label}</span>
                <span className="text-sm font-semibold tabular-nums">
                  {formatNumber(step.value)}
                  <span className="font-normal text-muted-foreground">
                    {" "}
                    · {percentOfVisitors(step.value, visitors)}% of visitors
                  </span>
                </span>
              </div>
              <div
                className="h-2.5 overflow-hidden rounded-full bg-muted"
                aria-hidden="true"
              >
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${width}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
