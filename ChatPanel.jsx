// SOT Pathfinders - chat with a senior, in a panel that opens from the side so it never sits in
// the way of page scrolling (frontend-only prototype). Every outgoing
// message passes the simulated AI Guardian; contact details are hidden, never delivered.
import { useEffect, useMemo, useRef, useState } from "react";
import { Send, ShieldCheck, ShieldAlert, X } from "lucide-react";
import { usePathfinders } from "./state.jsx";
import { useDialog } from "./motion/use-dialog.js";
import { screenMessage, greetingFor, isOnline } from "./data.js";
import { Button } from "./ui.jsx";
import { Avatar } from "./Portrait.jsx";

// Canned senior replies - rotated so the demo thread feels alive without a backend.
const REPLIES = [
  "Great question! The first few weeks feel big, but you settle in faster than you'd think.",
  "Totally normal to wonder about that - happy to walk you through it on a call.",
  "Honestly the hostel food is better than most people expect, veg and non-veg both.",
  "Faculty are really approachable here, just ask. That surprised me too when I joined.",
  "Let's book a quick call and I'll show you around properly.",
];

const REPLY_DELAY_MS = 1100;

export default function ChatPanel() {
  const { seniors, sessions, chats, addMessage, chatSeniorId: activeId, openChat, closeChat } = usePathfinders();
  const ref = useDialog(closeChat);

  // People you can message: whoever you have a call with, then seniors who are online.
  const chatable = useMemo(() => {
    const ids = new Set([...sessions.map((s) => s.seniorId), ...seniors.filter(isOnline).map((s) => s.id)]);
    return [...ids].map((id) => seniors.find((s) => s.id === id)).filter(Boolean);
  }, [sessions, seniors]);

  const senior = seniors.find((s) => s.id === activeId);
  const thread = chats[activeId] ?? [];
  const [draft, setDraft] = useState("");
  const [typingId, setTypingId] = useState(null);
  const threadRef = useRef(null);

  useEffect(() => {
    threadRef.current?.scrollTo({ top: threadRef.current.scrollHeight, behavior: "smooth" });
  }, [thread.length, activeId, typingId]);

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
    setTypingId(activeId);
    setTimeout(() => {
      setTypingId(null);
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

  const isTyping = typingId === activeId;
  return (
    <div className="pf-overlay pf-overlay--talk">
      <div className="pf-scrim" onClick={closeChat} />
      <div ref={ref} tabIndex={-1} className="pf-chat" role="dialog" aria-modal="true" aria-label={`Chat with ${senior.firstName}`} data-lenis-prevent>
        <div className="pf-chat-top">
          <Avatar id={senior.id} size={48} online={isOnline(senior)} photo />
          <span><strong>{senior.firstName}</strong><small>From {senior.homeState}</small></span>
          <button className="pf-close" onClick={closeChat} aria-label="Close"><X size={20} /></button>
        </div>
        <div className="pf-chat-people hide-scrollbar" role="group" aria-label="Choose a senior">
          {chatable.map((s) => (
            <button key={s.id} onClick={() => { openChat(s.id); setDraft(""); }} aria-pressed={s.id === activeId}>
              <Avatar id={s.id} size={46} photo />{s.firstName}
            </button>
          ))}
        </div>
        <div className="pf-thread" ref={threadRef} role="log">
          <p className="them">{greetingFor(senior.firstName)}</p>
          {thread.map((m) =>
            m.from === "system"
              ? <p key={m.id} className="alert"><ShieldAlert size={17} />{m.text}</p>
              : <p key={m.id} className={m.from === "family" ? "me" : "them"}>{m.text}</p>,
          )}
          {isTyping && <p className="them pf-typing" aria-label={`${senior.firstName} is typing`}><i /><i /><i /></p>}
        </div>
        <div className="pf-composer">
          <textarea rows={1} enterKeyHint="send" placeholder={`Message ${senior.firstName}`} value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={onKeyDown} aria-label={`Message ${senior.firstName}`} />
          <Button onClick={send} disabled={!draft.trim()} aria-label="Send"><Send size={19} /></Button>
          <small><ShieldCheck size={15} /> Private, and screened by AI Guardian</small>
        </div>
      </div>
    </div>
  );
}
