// SOT Pathfinders - footer, shown at the end of every page: a wavy red band where three seniors
// say hello in their own languages, then the wordmark.
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { onlineCount } from "./data.js";
import { Figure } from "./Portrait.jsx";
import { Button, Wave } from "./ui.jsx";

const LINKS = [
  { label: "Home", to: "/pathfinders" },
  { label: "Seniors", to: "/pathfinders/discover" },
  { label: "My calls", to: "/pathfinders/sessions" },
];

// Left, middle, right.
const HELLOS = [
  { id: "ananya", hello: "Namaskara!" },
  { id: "karthik", hello: "Vanakkam!" },
  { id: "priya", hello: "Nomoshkar!" },
];

/** Three seniors rise from behind the wave and say hello when they first come into view. */
function Crew() {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setSeen(true); io.disconnect(); }
    }, { threshold: 0.3 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`pf-crew ${seen ? "is-seen" : ""}`} aria-hidden="true">
      {HELLOS.map(({ id, hello }) => <div key={id}><Figure id={id} /><span>{hello}</span></div>)}
    </div>
  );
}

/** A small graduate waving hello beside the wordmark. */
function Mascot() {
  return (
    <svg className="pf-mascot" viewBox="0 0 200 210" fill="none" stroke="var(--dark)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M82 160V194H64M118 160V194H136" />
      <path d="M154 124C172 128 178 142 172 156" />
      <g className="pf-mascot-wave"><path d="M46 122C28 116 20 100 20 82" /><path d="M20 82L10 70M20 82L21 65M20 82L32 72" /></g>
      <circle cx="100" cy="112" r="56" fill="var(--red)" />
      <path d="M100 26L166 52L100 78L34 52Z" fill="var(--dark)" />
      <path d="M152 58V86" /><circle cx="152" cy="91" r="5" fill="#ffbe2e" />
      <path d="M82 100V110M118 100V110" stroke="#fff" strokeWidth="8" />
      <path d="M78 126C86 144 114 144 122 126Z" fill="#fff" stroke="#fff" strokeWidth="4" />
    </svg>
  );
}

export default function Footer() {
  const navigate = useNavigate();
  const book = () => navigate("/pathfinders/discover");
  return (
    <footer className="pf-footer">
      <div className="pf-band">
        <Wave />
        <div className="pf-wrap">
          <div>
            <h2>Someone here speaks your language</h2>
            <p>{onlineCount} seniors online now. Always free.</p>
            <Button size="lg" variant="white" onClick={book}>Book a call <ArrowRight size={19} /></Button>
          </div>
          <Crew />
        </div>
        <Wave />
      </div>
      <div className="pf-wrap pf-signoff">
        <div className="pf-signoff-text">
          <p>From hostel rooms to first hackathons, there's a senior who's done it.</p>
          <nav aria-label="Footer">{LINKS.map((n) => <Link key={n.to} to={n.to}>{n.label}</Link>)}</nav>
        </div>
        <p className="pf-wordmark">pathfinders<Mascot /></p>
        <small>Run by the SOT Student Council, upGrad School of Technology. Prototype with sample data.</small>
      </div>
    </footer>
  );
}
