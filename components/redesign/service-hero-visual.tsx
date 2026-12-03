/**
 * Decorative mock UI for single service-page heroes.
 * Kind is chosen in /admin/service-pages (hero_visual).
 */
export function ServiceHeroVisual({
  kind,
  label,
}: {
  kind: string;
  label: string;
}) {
  const visual =
    kind === "pipeline" ? (
      <PipelineMock />
    ) : kind === "flow" ? (
      <FlowMock />
    ) : kind === "voice" ? (
      <VoiceMock />
    ) : kind === "calendar" ? (
      <CalendarMock />
    ) : (
      <CrmMock />
    );

  return (
    <div className="rd-sp-visual" aria-hidden="true">
      <div className="rd-sp-visual-frame">
        <div className="rd-sp-visual-bar">
          <span />
          <span />
          <span />
          <b>{label}</b>
        </div>
        {visual}
      </div>
    </div>
  );
}

function PipelineMock() {
  const cols = [
    { name: "New", cards: ["Website enquiry", "Missed call"] },
    { name: "Booked", cards: ["Tuesday 10:30"] },
    { name: "Follow\u2011up", cards: ["Not sold yet", "Reminder set"] },
  ];
  return (
    <div className="rd-sp-pipe">
      {cols.map((col) => (
        <div className="rd-sp-pipe-col" key={col.name}>
          <small>{col.name}</small>
          {col.cards.map((card) => (
            <div className="rd-sp-pipe-card" key={card}>
              {card}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function FlowMock() {
  return (
    <div className="rd-sp-flow">
      <div className="rd-sp-flow-node">Form</div>
      <span className="rd-sp-flow-line" />
      <div className="rd-sp-flow-node is-mid">n8n</div>
      <span className="rd-sp-flow-line" />
      <div className="rd-sp-flow-node">CRM</div>
      <div className="rd-sp-flow-sub">
        <i>SMS</i>
        <i>Calendar</i>
        <i>Payment</i>
      </div>
    </div>
  );
}

function VoiceMock() {
  return (
    <div className="rd-sp-vmock">
      <div className="rd-sp-vturn is-agent">
        <small>AI Agent</small>
        <p>Hello, how can I help you today?</p>
      </div>
      <div className="rd-sp-vturn is-caller">
        <small>Caller</small>
        <p>I would like to book an appointment.</p>
      </div>
      <div className="rd-sp-vturn is-agent">
        <small>AI Agent</small>
        <p>I can do that. What day works for you?</p>
      </div>
      <div className="rd-sp-vlive">
        <span className="rd-sp-vdot" />
        Listening
      </div>
    </div>
  );
}

function CalendarMock() {
  return (
    <div className="rd-sp-cal">
      <div className="rd-sp-cal-head">This week</div>
      <div className="rd-sp-cal-grid">
        {["M", "T", "W", "T", "F"].map((day, i) => (
          <span key={`${day}-${i}`}>{day}</span>
        ))}
        {Array.from({ length: 5 }, (_, i) => (
          <b key={i} className={i === 2 ? "is-on" : undefined}>
            {i + 8}
          </b>
        ))}
      </div>
      <div className="rd-sp-cal-slot">10:30 — New appointment</div>
      <div className="rd-sp-cal-slot is-dim">14:00 — Reminder sent</div>
    </div>
  );
}

function CrmMock() {
  return (
    <div className="rd-sp-crm">
      {["New enquiry", "Appointment booked", "Follow-up due"].map((row, i) => (
        <div className="rd-sp-crm-row" key={row}>
          <span className={i === 1 ? "is-on" : undefined} />
          {row}
        </div>
      ))}
    </div>
  );
}
