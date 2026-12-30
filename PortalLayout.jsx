// SOT Pathfinders - family portal shell: brand header with active nav + a live
// "seniors online" pill, page content, and the persistent "Talk to a Senior" dock
// with its drawer (the PRD's four entry options).
import { MessageCircle, Video, CalendarClock, Wallet, ShieldCheck, X } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { usePathfinders } from "./state.jsx";
import { Button, Logo } from "./ui.jsx";

const NAV = [
  { label: "The program", to: "/pathfinders" },
  { label: "Browse seniors", to: "/pathfinders/discover" },
  { label: "Your sessions", to: "/pathfinders/sessions" },
];

const DRAWER_OPTIONS = [
  { key: "chat", icon: MessageCircle, title: "Chat now", desc: "Message a senior who is online. Replies in minutes." },
  { key: "video", icon: Video, title: "Video call now", desc: "A 30-minute call in your browser. Parents can join." },
  { key: "book", icon: CalendarClock, title: "Book a call for later", desc: "Pick a senior by state, language and interest." },
  { key: "fees", icon: Wallet, title: "Fees and admissions", desc: "Talk to the admissions team about fees and scholarships." },
];

function TalkDrawer() {
  const { drawerOpen, closeDrawer } = usePathfinders();
  const navigate = useNavigate();
  if (!drawerOpen) return null;
  const handleOption = (key) => {
    closeDrawer();
    if (key === "chat" || key === "video") navigate("/pathfinders/sessions");
    else if (key === "book") navigate("/pathfinders/discover");
  };
  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Talk to a Senior">
      <button
        aria-label="Close"
        onClick={closeDrawer}
        className="absolute inset-0 h-full w-full cursor-default"
        style={{ background: "rgba(26,22,24,0.38)" }}
      />
      <aside
        className="pf-rise relative flex h-full w-full max-w-md flex-col gap-4 overflow-y-auto p-6"
        style={{ background: "var(--pf-surface)", boxShadow: "var(--pf-shadow)" }}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold" style={{ color: "var(--pf-ink)" }}>Talk to a Senior</h2>
          <Button variant="ghost" size="sm" onClick={closeDrawer} aria-label="Close">
            <X size={18} /> Close
          </Button>
        </div>
        <p className="text-sm" style={{ color: "var(--pf-ink-2)" }}>
          Ask a current SOT student anything about campus life. <strong>5 seniors are online now.</strong>
        </p>
        <div className="flex flex-col gap-3">
          {DRAWER_OPTIONS.map(({ key, icon: Icon, title, desc }) => (
            <button
              key={key}
              className="pf-card pf-card--interactive flex items-start gap-3 p-4 text-left"
              onClick={() => handleOption(key)}
            >
              <span
                className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                style={{ background: "var(--pf-red-50)", color: "var(--pf-red)" }}
              >
                <Icon size={20} />
              </span>
              <span>
                <span className="block font-semibold" style={{ color: "var(--pf-ink)" }}>{title}</span>
                <span className="block text-sm" style={{ color: "var(--pf-muted)" }}>{desc}</span>
              </span>
            </button>
          ))}
        </div>
        <p
          className="mt-auto flex items-center gap-2 rounded-xl p-3 text-sm font-medium"
          style={{ background: "var(--pf-red-50)", color: "var(--pf-red-700)" }}
        >
          <ShieldCheck size={16} /> Every chat and call is screened by AI Guardian for everyone's safety.
        </p>
      </aside>
    </div>
  );
}

function TalkDock() {
  const { openDrawer } = usePathfinders();
  return (
    <button onClick={openDrawer} className="pf-btn pf-btn--primary pf-btn--lg pf-dock" style={{ boxShadow: "var(--pf-shadow-red)" }}>
      <span className="relative flex h-2.5 w-2.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-70" />
        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-white" />
      </span>
      Talk to a Senior
    </button>
  );
}

export default function PortalLayout({ children }) {
  const { family, openDrawer } = usePathfinders();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  return (
    <div className="pf-grain min-h-screen">
      <header
        className="sticky top-0 z-30 border-b backdrop-blur"
        style={{ borderColor: "var(--pf-line)", background: "rgba(251,247,246,0.82)" }}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
          <button onClick={() => navigate("/pathfinders")} aria-label="SOT Pathfinders home" className="rounded-xl">
            <Logo />
          </button>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Portal sections">
            {NAV.map((n) => (
              <button
                key={n.to}
                className="pf-nav-link"
                aria-current={pathname === n.to ? "page" : undefined}
                onClick={() => navigate(n.to)}
              >
                {n.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <span className="hidden sm:inline-flex">
              <span className="pf-live-pill"><span className="pf-live-dot" /> 5 seniors online</span>
            </span>
            {family && (
              <span className="hidden lg:inline-flex">
                <span className="pf-chip pf-chip--red">{family.name}</span>
              </span>
            )}
            <span className="hidden sm:inline-flex">
              <Button variant="primary" size="sm" onClick={openDrawer}>Talk to a Senior</Button>
            </span>
          </div>
        </div>
      </header>

      <main>{children}</main>

      <footer
        className="mt-20 border-t px-5 py-8 text-center text-sm"
        style={{ borderColor: "var(--pf-line)", color: "var(--pf-muted)" }}
      >
        Prototype with sample data. Names, achievements and numbers are illustrative. SOT Pathfinders ·
        upGrad School of Technology.
      </footer>

      <TalkDock />
      <TalkDrawer />
    </div>
  );
}
