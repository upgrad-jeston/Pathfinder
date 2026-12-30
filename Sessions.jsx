// SOT Pathfinders - "Your sessions": upcoming and past calls with a senior, plus the
// AI-Guardian-screened chat below. Frontend-only prototype.
import { useState } from "react";
import { Video, RotateCcw, CalendarCheck, Search, Clock, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { usePathfinders } from "./state.jsx";
import { campusLabel } from "./data.js";
import { Avatar, Button, PageHeader } from "./ui.jsx";
import { Reveal } from "./motion/reveal.jsx";
import ChatPanel from "./ChatPanel.jsx";
import BookingModal from "./BookingModal.jsx";

function SessionCard({ session, senior, onRebook }) {
  const [joining, setJoining] = useState(false);
  const isDone = session.status === "done";
  const online = senior.openSlots >= 20;
  return (
    <div data-reveal className="pf-card flex flex-col p-6">
      <div className="flex items-start gap-3">
        <Avatar name={senior.firstName} hue={senior.avatarHue} size={48} ring online={!isDone && online} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="truncate text-[1.05rem] font-bold" style={{ color: "var(--pf-ink)" }}>{senior.firstName}</h3>
            <span
              className="rounded-full px-2.5 py-0.5 text-xs font-semibold"
              style={isDone ? { background: "var(--pf-bg-2)", color: "var(--pf-muted)" } : { background: "var(--pf-red-50)", color: "var(--pf-red-700)" }}
            >
              {isDone ? "Completed" : "Confirmed"}
            </span>
          </div>
          <p className="mt-0.5 truncate text-xs" style={{ color: "var(--pf-muted)" }}>
            {campusLabel(senior.campus)} · from {senior.homeState}
          </p>
        </div>
      </div>

      <p className="mt-4 flex items-center gap-2 text-sm font-semibold" style={{ color: "var(--pf-ink)" }}>
        <CalendarCheck size={16} style={{ color: "var(--pf-red)" }} /> {session.when}
      </p>
      <p className="mt-1.5 text-sm" style={{ color: "var(--pf-ink-2)" }}>"{session.topic}"</p>

      <div className="mt-auto pt-5">
        <div className="border-t pt-4" style={{ borderColor: "var(--pf-line)" }}>
          {isDone ? (
            <Button variant="outline" size="sm" onClick={() => onRebook(senior.id)}>
              <RotateCcw size={15} /> Book again
            </Button>
          ) : joining ? (
            <p className="flex items-center gap-2 text-sm" style={{ color: "var(--pf-ink-2)" }}>
              <Clock size={15} style={{ color: "var(--pf-red)", flexShrink: 0 }} /> A one-time join link appears here 5 minutes before your slot.
            </p>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <Button variant="primary" size="sm" onClick={() => setJoining(true)}>
                <Video size={15} /> Join call
              </Button>
              <span className="inline-flex items-center gap-1 text-xs" style={{ color: "var(--pf-muted)" }}>
                <Users size={13} /> Parents can join
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SessionGroup({ title, note, sessions, seniorById, onRebook }) {
  if (sessions.length === 0) return null;
  return (
    <div className="mb-10">
      <div className="mb-4 flex items-baseline gap-2">
        <h2 className="pf-display text-xl" style={{ color: "var(--pf-ink)" }}>{title}</h2>
        <span className="text-sm" style={{ color: "var(--pf-muted)" }}>{note}</span>
      </div>
      <Reveal className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {sessions.map((s) => {
          const senior = seniorById(s.seniorId);
          if (!senior) return null;
          return <SessionCard key={s.id} session={s} senior={senior} onRebook={onRebook} />;
        })}
      </Reveal>
    </div>
  );
}

export default function Sessions() {
  const { sessions, seniors, activeSenior, openSenior } = usePathfinders();
  const navigate = useNavigate();
  const seniorById = (id) => seniors.find((s) => s.id === id);

  const upcoming = sessions.filter((s) => s.status === "confirmed");
  const past = sessions.filter((s) => s.status !== "confirmed");

  return (
    <div>
      <PageHeader
        eyebrow="Your sessions"
        title={<>Your calls, all in <span className="pf-serif" style={{ color: "var(--pf-red)" }}>one place.</span></>}
      >
        <p className="max-w-xl text-sm sm:text-base" style={{ color: "var(--pf-ink-2)" }}>
          Join your next call, revisit a past one, or rebook a senior you clicked with. Every call is 30 minutes and AI-Guardian screened.
        </p>
      </PageHeader>

      <div className="mx-auto max-w-6xl px-5 py-7">
        {sessions.length === 0 ? (
          <div className="pf-card flex flex-col items-center gap-3 px-6 py-16 text-center">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-full" style={{ background: "var(--pf-red-50)", color: "var(--pf-red)" }}>
              <CalendarCheck size={22} />
            </span>
            <h3 className="font-bold" style={{ color: "var(--pf-ink)" }}>No sessions yet</h3>
            <p className="max-w-sm text-sm" style={{ color: "var(--pf-muted)" }}>
              Find a senior who was in your shoes and book a 30-minute call.
            </p>
            <Button variant="primary" onClick={() => navigate("/pathfinders/discover")}>
              <Search size={16} /> Browse seniors
            </Button>
          </div>
        ) : (
          <>
            <SessionGroup title="Upcoming" note={`${upcoming.length} confirmed`} sessions={upcoming} seniorById={seniorById} onRebook={openSenior} />
            <SessionGroup title="Past" note={`${past.length} completed`} sessions={past} seniorById={seniorById} onRebook={openSenior} />
          </>
        )}

        <ChatPanel />
      </div>

      {activeSenior && <BookingModal />}
    </div>
  );
}
