// SOT Pathfinders - "My calls": the next call as one red card, then other upcoming and past
// calls. Chat opens in the side panel (ChatPanel.jsx). Frontend-only prototype.
import { useState } from "react";
import { ArrowRight, Clock, MessageCircle, RotateCcw, Video } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { usePathfinders } from "./state.jsx";
import { formatDate, formatDay, formatTime } from "./slots.js";
import { Button } from "./ui.jsx";
import { Avatar, Figure } from "./Portrait.jsx";
import { Reveal } from "./motion/reveal.jsx";

const JoinNote = () => <p className="pf-join-note" role="status"><Clock size={18} /> Your join link appears here 5 minutes before the call.</p>;

function NextCall({ session, senior }) {
  const { openChat } = usePathfinders();
  const [joining, setJoining] = useState(false);
  return (
    <article className="pf-next" data-reveal>
      <span className="pf-next-face" aria-hidden="true"><Figure id={senior.id} box="30 32 240 240" photo /></span>
      <div className="pf-next-who">
        <p>Your next call</p>
        <h2>{senior.firstName}</h2>
        <p>{session.topic}</p>
      </div>
      <div className="pf-next-when">
        <p>{formatDay(session.at)}</p>
        <strong>{formatTime(session.at)}</strong>
        <p>30 minutes, parents can join</p>
      </div>
      <div className="pf-next-act">
        {joining ? <JoinNote /> : <Button size="lg" variant="white" onClick={() => setJoining(true)}><Video size={19} /> Join call</Button>}
        <Button size="lg" variant="clear" onClick={() => openChat(senior.id)}><MessageCircle size={19} /> Message</Button>
      </div>
    </article>
  );
}

function CallRow({ session, senior }) {
  const { openChat, openSenior } = usePathfinders();
  const [joining, setJoining] = useState(false);
  const upcoming = session.status === "confirmed";
  return (
    <li>
      <Avatar id={senior.id} size={60} photo />
      <span className="pf-call-who">
        <strong>{senior.firstName}</strong>
        <small>{upcoming ? `${formatDay(session.at)}, ${formatTime(session.at)}` : formatDate(session.at)}</small>
      </span>
      <span className="pf-call-topic">{session.topic}</span>
      <Button variant="outline" onClick={() => openChat(senior.id)} aria-label={`Message ${senior.firstName}`}><MessageCircle size={18} /></Button>
      {upcoming
        ? <Button onClick={() => setJoining(true)} disabled={joining}><Video size={18} /> Join</Button>
        : <Button variant="outline" onClick={() => openSenior(senior.id)}><RotateCcw size={17} /> Rebook</Button>}
      {joining && <JoinNote />}
    </li>
  );
}

export default function Sessions() {
  const { sessions, seniors } = usePathfinders();
  const navigate = useNavigate();
  const browse = () => navigate("/pathfinders/discover");
  const seniorById = (id) => seniors.find((s) => s.id === id);

  const known = sessions.filter((s) => seniorById(s.seniorId));
  const upcoming = known.filter((s) => s.status === "confirmed").sort((a, b) => a.at - b.at);
  const past = known.filter((s) => s.status !== "confirmed").sort((a, b) => b.at - a.at);
  const [next, ...later] = upcoming;

  return (
    <div className="pf-wrap pf-sessions">
      <header className="pf-pagehead pf-pagehead--row">
        <h1>My calls</h1>
        <Button variant="outline" onClick={browse}>Book a call <ArrowRight size={18} /></Button>
      </header>

      <Reveal>
        {next ? (
          <NextCall key={next.id} session={next} senior={seniorById(next.seniorId)} />
        ) : (
          <div className="pf-empty" data-reveal>
            <h2>No calls coming up</h2>
            <p>Find a senior who was in your shoes and book a 30-minute call.</p>
            <Button onClick={browse}>Browse seniors</Button>
          </div>
        )}
      </Reveal>

      {[["Also coming up", later], ["Past calls", past]].map(([title, calls]) => calls.length > 0 && (
        <section key={title} className="pf-calls">
          <h2>{title}</h2>
          <ul>{calls.map((s) => <CallRow key={s.id} session={s} senior={seniorById(s.seniorId)} />)}</ul>
        </section>
      ))}
    </div>
  );
}
