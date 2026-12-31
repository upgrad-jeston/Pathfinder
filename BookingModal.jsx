// SOT Pathfinders - senior profile + 30-minute slot picker (frontend-only prototype).
// Confirming records a mock session in local state. Shows only family-visible fields.
import { useRef, useState } from "react";
import { X, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { usePathfinders } from "./state.jsx";
import { campusLabel, isOnline } from "./data.js";
import { DAYS, WEEKS_OPEN, formatDay, formatTime, slotsForDay, timeAt, weekdayIndex } from "./slots.js";
import { Button, Online, Stars } from "./ui.jsx";
import { Portrait } from "./Portrait.jsx";
import { MOTION_OK } from "./motion/gsap.js";
import SuccessTick from "./SuccessTick.jsx";
import { useDialog } from "./motion/use-dialog.js";

// Only times you can act on are listed: free ones, and any you already booked.
const shown = (slot) => slot.free || slot.booked;

function Confirmed({ senior, at, onClose }) {
  const navigate = useNavigate();
  const part = (opts) => new Date(at).toLocaleDateString("en-GB", opts);
  return (
    <div className="pf-booked">
      <SuccessTick />
      <h2 role="status">You're booked!</h2>
      <div className="pf-pass">
        <div className="pf-pass-who">
          <Portrait id={senior.id} photo />
          <p><strong>{senior.firstName}</strong>From {senior.homeState}</p>
        </div>
        <dl>
          <div><dt>{part({ weekday: "long" })}</dt><dd>{part({ day: "numeric", month: "short" })}</dd></div>
          <div><dt>30 minutes</dt><dd>{formatTime(at)}</dd></div>
        </dl>
      </div>
      <p className="pf-booked-note">Your join link opens 5 minutes before. Parents can join too.</p>
      <Button size="lg" onClick={() => { onClose(); navigate("/pathfinders/sessions"); }}>See my calls</Button>
      <button type="button" className="pf-booked-done" onClick={onClose}>Done</button>
    </div>
  );
}

// The open weeks at a glance, so no month switching is needed even at the end of a month.
function Calendar({ days, activeKey, onPick }) {
  const month = (at, opts) => new Date(at).toLocaleDateString("en-GB", opts);
  const first = days[0].date;
  const last = days[days.length - 1].date;
  const to = month(last, { month: "long", year: "numeric" });
  const sameYear = new Date(first).getFullYear() === new Date(last).getFullYear();
  const from = month(first, sameYear ? { month: "long" } : { month: "long", year: "numeric" });
  return (
    <div className="pf-cal" role="group" aria-label="Choose a day">
      <p>{new Date(first).getMonth() === new Date(last).getMonth() ? to : `${from} to ${to}`}</p>
      <div>
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <span key={d} aria-hidden="true">{d}</span>)}
        {Array.from({ length: WEEKS_OPEN * 7 }, (_, i) => {
          const offset = i - weekdayIndex;
          const date = new Date(timeAt(offset, 12));
          const day = days[offset];
          if (!day) return <i key={i} aria-hidden="true">{date.getDate()}</i>;
          const label = `${date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}, ${day.open ? `${day.open} open` : "no times"}`;
          return (
            <button key={i} type="button" className={offset === 0 ? "is-today" : ""} disabled={!day.slots.some(shown)} aria-pressed={day.key === activeKey} aria-label={label} onClick={() => onPick(day.key)}>
              {date.getDate()}
              {date.getDate() === 1 && <small>{month(date, { month: "short" })}</small>}
              {offset === 0 && <small>Today</small>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function BookingModal() {
  const { activeSenior: senior, closeSenior, bookSlot, sessions } = usePathfinders();
  const days = DAYS.map((day) => {
    const slots = slotsForDay(senior.id, day, sessions);
    return { ...day, date: timeAt(day.offset, 12), slots, open: slots.filter((s) => s.free).length };
  });
  const [activeKey, setActiveKey] = useState(() => (days.find((d) => d.open) ?? days[0]).key);
  const [picked, setPicked] = useState(null);
  const [confirmed, setConfirmed] = useState(false);
  const ref = useDialog(closeSenior);
  const active = days.find((d) => d.key === activeKey);

  const times = useRef(null);
  const pickDay = (key) => {
    if (key === activeKey) return;
    setActiveKey(key);
    setPicked(null);
    // On short phones the times sit below the calendar: bring them into view.
    requestAnimationFrame(() => times.current?.scrollIntoView({ block: "nearest", behavior: window.matchMedia(MOTION_OK).matches ? "smooth" : "auto" }));
  };

  const handleConfirm = () => {
    if (!picked) return;
    bookSlot({ seniorId: senior.id, at: picked });
    setConfirmed(true);
    ref.current?.focus(); // the button just pressed is about to go away
  };

  return (
    <div className="pf-overlay">
      <div className="pf-scrim" onClick={closeSenior} />
      <div ref={ref} tabIndex={-1} className={`pf-booking ${confirmed ? "is-booked" : ""}`} role="dialog" aria-modal="true" aria-label={`Book a call with ${senior.firstName}`} data-lenis-prevent>
        <button className="pf-close" onClick={closeSenior} aria-label="Close"><X size={20} /></button>

        {confirmed ? (
          <Confirmed senior={senior} at={picked} onClose={closeSenior} />
        ) : (
          <>
            <div className="pf-booking-who">
              <div>
                <h2>{senior.firstName}</h2>
                <p>From {senior.homeState}</p>
                <div className="pf-booking-meta"><Stars rating={senior.rating} /><span>{senior.sessions} sessions</span>{isOnline(senior) && <Online />}</div>
              </div>
              <Portrait id={senior.id} photo />
            </div>
            <div className="pf-booking-main">
              <div className="pf-booking-scroll">
                <h3>Pick a time</h3>
                <p className="pf-booking-note">30-minute video call, screened by AI Guardian. Parents can join.</p>
                <Calendar days={days} activeKey={activeKey} onPick={pickDay} />
                <div ref={times} className="pf-times">
                  <h4 aria-live="polite">{new Date(active.date).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</h4>
                  <div className="pf-slots">
                    {active.slots.filter(shown).map((s) => (
                      <button key={s.at} disabled={!s.free} aria-pressed={picked === s.at} onClick={() => setPicked(s.at)}>
                        {formatTime(s.at)}{s.booked && <small>Yours</small>}
                      </button>
                    ))}
                  </div>
                </div>

                <h3>About {senior.firstName}</h3>
                <p className="pf-booking-bio">{senior.bio}</p>
                <dl className="pf-booking-facts">
                  <div><dt>Studies at</dt><dd>{campusLabel(senior.campus)}, {senior.year}</dd></div>
                  <div><dt>Speaks</dt><dd>{senior.languages.join(", ")}</dd></div>
                  <div><dt>Into</dt><dd>{senior.interest}</dd></div>
                  <div><dt>Known for</dt><dd>{senior.achievements.join(". ")}</dd></div>
                </dl>
              </div>
              <div className="pf-booking-foot">
                <Button size="lg" onClick={handleConfirm} disabled={!picked}>
                  {picked ? <>Book {formatDay(picked)}, {formatTime(picked)} <ArrowRight size={18} /></> : "Pick a time"}
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
