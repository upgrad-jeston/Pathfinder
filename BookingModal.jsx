// SOT Pathfinders - senior profile + 30-minute slot picker (frontend-only prototype).
// Opens from a senior card; confirming records a mock session in local state. Shows only
// PRD-approved, family-visible fields - never contact details.
import { useState } from "react";
import { X, CalendarClock, ShieldCheck, Check, Sparkles, Video, Users } from "lucide-react";
import { usePathfinders } from "./state.jsx";
import { campusLabel } from "./data.js";
import { Avatar, Button, Chip, Stars, Meter } from "./ui.jsx";

const EVENING = ["5:00 pm", "5:30 pm", "6:00 pm", "6:30 pm", "7:00 pm", "7:30 pm", "8:00 pm"];
const DAYS = [
  { key: "today", label: "Today" },
  { key: "tomorrow", label: "Tomorrow" },
  { key: "day3", label: "In 2 days" },
];
const MAX_SLOTS = 25;

// Deterministic per senior+day so the "times outside their classes" feel real and stable.
function hashString(value) {
  let hash = 0;
  for (const char of value) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return hash;
}
function slotsForDay(seniorId, dayKey) {
  const hash = hashString(`${seniorId}:${dayKey}`);
  const times = EVENING.filter((_, i) => ((hash >> i) & 1) === 1);
  return times.length ? times : EVENING.slice(1, 4);
}

function ConfirmView({ senior, picked, onClose }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <span className="pf-rise inline-flex h-16 w-16 items-center justify-center rounded-full" style={{ background: "var(--pf-red)", color: "#fff", boxShadow: "var(--pf-shadow-red)" }}>
        <Check size={32} />
      </span>
      <h3 className="pf-display mt-5 text-3xl" style={{ color: "var(--pf-ink)" }}>
        You're <span className="pf-serif" style={{ color: "var(--pf-red)" }}>booked!</span>
      </h3>
      <p className="mt-3 max-w-xs text-sm" style={{ color: "var(--pf-ink-2)" }}>
        Your call with <strong>{senior.firstName}</strong> is set for <strong>{picked.dayLabel}, {picked.time}</strong>.
        We'll send a reminder with a one-time join link — find it under <strong>Your sessions</strong>.
      </p>
      <div className="mt-4 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold" style={{ background: "var(--pf-red-50)", color: "var(--pf-red-700)" }}>
        <Video size={13} /> 30-minute video call · parents can join
      </div>
      <Button variant="primary" className="mt-7" onClick={onClose}>Done</Button>
    </div>
  );
}

export default function BookingModal() {
  const { activeSenior, closeSenior, bookSlot } = usePathfinders();
  const [activeDay, setActiveDay] = useState(DAYS[0].key);
  const [picked, setPicked] = useState(null); // { dayLabel, time }
  const [confirmed, setConfirmed] = useState(false);

  if (!activeSenior) return null;
  const senior = activeSenior;
  const online = senior.openSlots >= 20;
  const times = slotsForDay(senior.id, activeDay);
  const activeLabel = DAYS.find((d) => d.key === activeDay).label;

  const handleConfirm = () => {
    if (!picked) return;
    bookSlot({ seniorId: senior.id, when: `${picked.dayLabel}, ${picked.time}` });
    setConfirmed(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Book a call with ${senior.firstName}`}
    >
      <button aria-label="Close" onClick={closeSenior} className="absolute inset-0 h-full w-full cursor-default" style={{ background: "rgba(26,22,24,0.48)" }} />
      <div
        className="pf-rise relative flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl"
        style={{ background: "var(--pf-surface)", boxShadow: "var(--pf-shadow)" }}
      >
        {confirmed ? (
          <ConfirmView senior={senior} picked={picked} onClose={closeSenior} />
        ) : (
          <>
            {/* Header band */}
            <div
              className="relative px-6 pb-5 pt-6"
              style={{ background: "radial-gradient(420px 180px at 92% -30%, var(--pf-red-50), transparent 72%)", borderBottom: "1px solid var(--pf-line)" }}
            >
              <button onClick={closeSenior} aria-label="Close" className="pf-btn pf-btn--ghost pf-btn--sm absolute right-4 top-4">
                <X size={18} />
              </button>
              <div className="flex items-start gap-4">
                <Avatar name={senior.firstName} hue={senior.avatarHue} size={60} ring online={online} />
                <div className="min-w-0 flex-1 pr-8">
                  <div className="flex items-center gap-2">
                    <h2 className="truncate text-xl font-bold" style={{ color: "var(--pf-ink)" }}>{senior.firstName}</h2>
                    <Stars rating={senior.rating} />
                  </div>
                  <p className="mt-0.5 text-sm" style={{ color: "var(--pf-muted)" }}>
                    {campusLabel(senior.campus)} · {senior.year} · from {senior.homeState}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {senior.languages.map((l) => <Chip key={l}>{l}</Chip>)}
                    <Chip tone="red">{senior.interest}</Chip>
                  </div>
                </div>
              </div>
            </div>

            {/* Body */}
            <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
              <p className="text-sm" style={{ color: "var(--pf-ink-2)" }}>{senior.bio}</p>
              <ul className="mt-3 space-y-1.5">
                {senior.achievements.map((item) => (
                  <li key={item} className="flex gap-2 text-sm" style={{ color: "var(--pf-ink-2)" }}>
                    <Sparkles size={15} style={{ color: "var(--pf-red)", marginTop: 2, flexShrink: 0 }} /> {item}
                  </li>
                ))}
              </ul>

              <div className="mt-5 flex items-center justify-between text-xs" style={{ color: "var(--pf-muted)" }}>
                <span>{senior.openSlots} slots open this week</span>
                <span>{senior.sessions} sessions · 30 min each</span>
              </div>
              <Meter value={senior.openSlots} max={MAX_SLOTS} className="mt-2" />

              <div className="mt-6 flex items-center gap-2">
                <CalendarClock size={18} style={{ color: "var(--pf-red)" }} />
                <h3 className="font-bold" style={{ color: "var(--pf-ink)" }}>Pick a 30-minute slot</h3>
              </div>
              <p className="mt-1 text-xs" style={{ color: "var(--pf-muted)" }}>
                Only times outside {senior.firstName}'s classes are shown.
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                {DAYS.map((d) => (
                  <button
                    key={d.key}
                    onClick={() => setActiveDay(d.key)}
                    className={`pf-btn pf-btn--sm ${activeDay === d.key ? "pf-btn--primary" : "pf-btn--outline"}`}
                    aria-pressed={activeDay === d.key}
                  >
                    {d.label}
                  </button>
                ))}
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {times.map((time) => {
                  const isPicked = picked?.dayLabel === activeLabel && picked?.time === time;
                  return (
                    <button
                      key={time}
                      onClick={() => setPicked({ dayLabel: activeLabel, time })}
                      className={`pf-btn pf-btn--sm ${isPicked ? "pf-btn--primary" : "pf-btn--outline"}`}
                      aria-pressed={isPicked}
                    >
                      {time}
                    </button>
                  );
                })}
              </div>

              <p className="mt-5 flex items-start gap-2 rounded-xl p-3 text-xs" style={{ background: "var(--pf-bg-2)", color: "var(--pf-ink-2)" }}>
                <Users size={14} style={{ color: "var(--pf-red)", marginTop: 1, flexShrink: 0 }} /> Parents can join the call. A one-time link appears 5 minutes before your slot.
              </p>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between gap-3 border-t p-4" style={{ borderColor: "var(--pf-line)" }}>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium" style={{ color: "var(--pf-red-700)" }}>
                <ShieldCheck size={14} /> AI Guardian screens the call
              </span>
              <Button variant="primary" onClick={handleConfirm} disabled={!picked} style={!picked ? { opacity: 0.5, cursor: "not-allowed" } : undefined}>
                {picked ? `Book ${picked.time}` : "Pick a slot"}
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
