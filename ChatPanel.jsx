// SOT Pathfinders - "Ask your senior" chat (frontend-only prototype). Every outgoing
// message passes the simulated AI Guardian; contact details are hidden, never delivered.
import { useEffect, useMemo, useRef, useState } from "react";
import { Send, ShieldCheck, ShieldAlert } from "lucide-react";
import { usePathfinders } from "./state.jsx";
import { screenMessage, greetingFor, campusLabel } from "./data.js";
import { Avatar } from "./ui.jsx";

// Canned senior replies - rotated so the demo thread feels alive without a backend.
const REPLIES = [
  "Great question! The first few weeks feel big, but you settle in faster than you'd think.",
  "Totally normal to wonder about that - happy to walk you through it on a call.",
  "Honestly the hostel food is better than most people expect, veg and non-veg both.",
  "Faculty are really approachable here, just ask. That surprised me too when I joined.",
  "Let's book a quick call and I'll show you around properly.",
];

const REPLY_DELAY_MS = 1100;

function Bubble({ from, senior, children }) {
  const isFamily = from === "family";
  return (
    <div className={`flex items-end gap-2 ${isFamily ? "flex-row-reverse" : ""}`}>
      {!isFamily && <Avatar name={senior.firstName} hue={senior.avatarHue} size={28} />}
      <div
        className="max-w-[78%] rounded-2xl px-3.5 py-2 text-sm"
        style={
          isFamily
            ? { background: "var(--pf-red)", color: "#fff", borderBottomRightRadius: 6 }
            : { background: "var(--pf-surface)", color: "var(--pf-ink)", border: "1px solid var(--pf-line)", borderBottomLeftRadius: 6 }
        }
      >
        {children}
      </div>
    </div>
  );
}

export default function ChatPanel() {
  const { seniors, sessions, chats, addMessage } = usePathfinders();

  // People you can message: whoever you have a session with, else a few seniors.
  const chatable = useMemo(() => {
    const ids = [...new Set(sessions.map((s) => s.seniorId))];
    const fromSessions = ids.map((id) => seniors.find((s) => s.id === id)).filter(Boolean);
    return fromSessions.length ? fromSessions : seniors.slice(0, 3);
  }, [sessions, seniors]);

  const [activeId, setActiveId] = useState(() => chatable[0]?.id ?? seniors[0].id);
  const senior = seniors.find((s) => s.id === activeId) ?? chatable[0];
  const thread = chats[activeId] ?? [];
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [thread.length, activeId, typing]);

  const send = () => {
    const text = draft.trim();
    if (!text) return;

    const screen = screenMessage(text);
    if (screen.blocked) {
      addMessage(activeId, {
        id: `m${Date.now()}`,
        from: "system",
        text: `AI Guardian hid that - it looked like a ${screen.reason}. Keep chats on the platform; seniors never need your contact details.`,
      });
      setDraft("");
      return;
    }

    addMessage(activeId, { id: `m${Date.now()}`, from: "family", text });
    setDraft("");
    const reply = REPLIES[thread.length % REPLIES.length];
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      addMessage(activeId, { id: `m${Date.now()}-r`, from: "senior", text: reply });
    }, REPLY_DELAY_MS);
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  if (!senior) return null;

  return (
    <section className="pf-card mt-12 overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b p-4" style={{ borderColor: "var(--pf-line)" }}>
        <div>
          <h2 className="font-bold" style={{ color: "var(--pf-ink)" }}>Ask your senior</h2>
          <p className="text-xs" style={{ color: "var(--pf-muted)" }}>Messages are private and stay on the platform.</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold" style={{ background: "var(--pf-red-50)", color: "var(--pf-red-700)" }}>
          <ShieldCheck size={14} /> AI Guardian on
        </span>
      </div>

      {/* Senior switcher */}
      <div className="flex gap-2 overflow-x-auto border-b px-4 py-3 hide-scrollbar" style={{ borderColor: "var(--pf-line)" }}>
        {chatable.map((s) => {
          const isActive = s.id === activeId;
          const online = s.openSlots >= 20;
          return (
            <button
              key={s.id}
              onClick={() => setActiveId(s.id)}
              className="flex shrink-0 items-center gap-2 rounded-full border px-2 py-1 pr-3 text-sm font-medium transition"
              style={{
                borderColor: isActive ? "var(--pf-red)" : "var(--pf-line-2)",
                background: isActive ? "var(--pf-red-50)" : "var(--pf-surface)",
                color: isActive ? "var(--pf-red-700)" : "var(--pf-ink-2)",
              }}
              aria-pressed={isActive}
            >
              <Avatar name={s.firstName} hue={s.avatarHue} size={24} online={online} />
              {s.firstName}
            </button>
          );
        })}
      </div>

      {/* Thread */}
      <div className="flex h-80 flex-col gap-3 overflow-y-auto p-4 hide-scrollbar" style={{ background: "var(--pf-bg)" }}>
        <p className="text-center text-xs" style={{ color: "var(--pf-muted)" }}>
          {campusLabel(senior.campus)} · {senior.year} · from {senior.homeState}
        </p>
        <Bubble from="senior" senior={senior}>{greetingFor(senior.firstName)}</Bubble>
        {thread.map((m) =>
          m.from === "system" ? (
            <div key={m.id} className="mx-auto flex max-w-sm items-start gap-2 rounded-xl px-3 py-2 text-xs" style={{ background: "#fff7ed", color: "#9a3412", border: "1px solid #fed7aa" }}>
              <ShieldAlert size={14} className="mt-0.5 shrink-0" />
              <span>{m.text}</span>
            </div>
          ) : (
            <Bubble key={m.id} from={m.from} senior={senior}>{m.text}</Bubble>
          ),
        )}
        {typing && (
          <div className="flex items-end gap-2">
            <Avatar name={senior.firstName} hue={senior.avatarHue} size={28} />
            <div className="rounded-2xl px-3.5 py-2.5" style={{ background: "var(--pf-surface)", border: "1px solid var(--pf-line)", borderBottomLeftRadius: 6 }}>
              <span className="pf-typing" aria-label={`${senior.firstName} is typing`}><span /><span /><span /></span>
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Composer */}
      <div className="flex items-end gap-2 border-t p-3" style={{ borderColor: "var(--pf-line)" }}>
        <textarea
          rows={1}
          className="pf-input resize-none"
          placeholder={`Message ${senior.firstName}…`}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKeyDown}
          aria-label={`Message ${senior.firstName}`}
        />
        <button onClick={send} disabled={!draft.trim()} aria-label="Send" className="pf-btn pf-btn--primary" style={!draft.trim() ? { opacity: 0.5, cursor: "not-allowed" } : undefined}>
          <Send size={18} />
        </button>
      </div>
    </section>
  );
}
