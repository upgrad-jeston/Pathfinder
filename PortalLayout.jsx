// SOT Pathfinders - portal shell: page content, footer, the "Talk to a senior" drawer, the
// booking dialog and the top bar with the logo, a talk button and a menu.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowRight, CalendarClock, House, Menu, MessageCircle, Phone, ShieldCheck, Video, Wallet, X } from "lucide-react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { usePathfinders } from "./state.jsx";
import { isOnline, onlineCount, seniors } from "./data.js";
import { formatDay, formatTime } from "./slots.js";
import { Avatar, Figure } from "./Portrait.jsx";
import { Logo } from "./ui.jsx";
import { jumpToTop } from "./motion/smooth-scroll.js";
import { useDialog } from "./motion/use-dialog.js";
import Footer from "./Footer.jsx";
import BookingModal from "./BookingModal.jsx";
import ChatPanel from "./ChatPanel.jsx";

// Two big choices for right now, two quieter ones below.
const NOW = [
  { key: "chat", icon: MessageCircle, title: "Chat now", desc: "Replies in minutes" },
  { key: "video", icon: Video, title: "Video call", desc: "Parents can join" },
];
const LATER = [
  { key: "book", icon: CalendarClock, title: "Book a call for later" },
  { key: "fees", icon: Wallet, title: "Fees and admissions" },
];
const ONLINE_FACES = seniors.filter(isOnline).slice(0, 4);

function TalkDrawer() {
  const { closeDrawer, openChat, sessions } = usePathfinders();
  const navigate = useNavigate();
  const ref = useDialog(closeDrawer);
  const handleOption = (key) => {
    closeDrawer();
    // Chat opens with the senior you have a call with, else whoever is online.
    if (key === "chat") openChat(sessions.find((s) => s.status === "confirmed")?.seniorId ?? ONLINE_FACES[0].id);
    else if (key === "video") navigate("/pathfinders/sessions");
    else if (key === "book") navigate("/pathfinders/discover");
  };
  return (
    <div className="pf-overlay pf-overlay--talk">
      <div className="pf-scrim" onClick={closeDrawer} />
      <div ref={ref} tabIndex={-1} className="pf-talk" role="dialog" aria-modal="true" aria-label="Talk to a senior" data-lenis-prevent>
        <button className="pf-close" onClick={closeDrawer} aria-label="Close"><X size={20} /></button>
        <div className="pf-talk-faces">
          {ONLINE_FACES.map((s) => <Avatar key={s.id} id={s.id} size={46} photo />)}
          <span className="pf-online"><i /> {onlineCount} online</span>
        </div>
        <h2>Talk to a senior</h2>
        <div className="pf-talk-now">
          {NOW.map(({ key, icon: Icon, title, desc }) => (
            <button key={key} onClick={() => handleOption(key)}><Icon size={26} /><span><strong>{title}</strong>{desc}</span></button>
          ))}
        </div>
        <div className="pf-talk-later">
          {LATER.map(({ key, icon: Icon, title }) => (
            <button key={key} onClick={() => handleOption(key)}><Icon size={20} />{title}<ArrowRight size={18} /></button>
          ))}
        </div>
        <p><ShieldCheck size={16} /> Every chat and call is screened by AI Guardian</p>
      </div>
    </div>
  );
}

/** The menu is three tiles: seniors large, with faces, then home and your calls. A red dot marks the open page. */
function TopNav() {
  const { sessions, openDrawer } = usePathfinders();
  const { key } = useLocation();
  const [open, setOpen] = useState(false);
  const toggle = useRef(null);
  const bar = useRef(null);
  const [onRed, setOnRed] = useState(false);
  const close = () => setOpen(false);

  useEffect(close, [key]);
  // The bar is red while the home page's red hero is behind it, and white everywhere else.
  useLayoutEffect(() => {
    const update = () => {
      const hero = document.querySelector(".pf-hero");
      setOnRed(Boolean(hero) && hero.getBoundingClientRect().bottom > bar.current.offsetHeight);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [key]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      close();
      toggle.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const next = sessions.filter((s) => s.status === "confirmed").sort((a, b) => a.at - b.at)[0];
  const Icon = open ? X : Menu;

  return (
    <header ref={bar} className={`pf-top${open ? " is-open" : ""}${onRed ? " is-red" : ""}`}>
      {open && <div className="pf-top-scrim" onClick={close} />}
      <div className="pf-wrap pf-top-row">
        <Link to="/pathfinders" className="pf-top-logo" aria-label="SOT Pathfinders home"><Logo /></Link>
        <button type="button" className="pf-top-talk" onClick={() => { close(); openDrawer(); }} aria-label="Talk to a senior">
          <i /><span>Talk<b> to a senior</b></span>
        </button>
        <button ref={toggle} type="button" className="pf-top-menu" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="pf-menu">
          <span>{open ? "Close" : "Menu"}</span><Icon size={21} aria-hidden="true" />
        </button>
        {open && (
          <nav id="pf-menu" className="pf-menu" aria-label="Main">
            <NavLink to="/pathfinders/discover" className="pf-menu-seniors">
              <strong>Seniors</strong>
              <span aria-hidden="true">{["rohan", "priya", "karthik"].map((id) => <Figure key={id} id={id} />)}</span>
            </NavLink>
            <NavLink to="/pathfinders" end><House size={26} /><strong>Home</strong><small>How it works</small></NavLink>
            <NavLink to="/pathfinders/sessions"><Phone size={26} /><strong>My calls</strong><small>{next ? `${formatDay(next.at)}, ${formatTime(next.at).replace(" ", "\u00a0")}` : "None booked yet"}</small></NavLink>
          </nav>
        )}
      </div>
    </header>
  );
}

export default function PortalLayout({ children }) {
  const { drawerOpen, activeSenior, chatSeniorId } = usePathfinders();
  const { key } = useLocation(); // new on every link click, even to the page you are on

  // Every link opens its page at the top, not wherever the last one was scrolled to.
  useLayoutEffect(jumpToTop, [key]);

  return (
    <>
      <TopNav />
      <main>{children}</main>

      <Footer />

      {drawerOpen && <TalkDrawer />}
      {chatSeniorId && <ChatPanel />}
      {activeSenior && <BookingModal key={activeSenior.id} />}
    </>
  );
}
