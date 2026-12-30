// SOT Pathfinders - family portal landing, rebuilt to the upGrad house bar.
// Hero: GSAP SplitText headline + warm MeshGradient atmosphere + pointer-parallax senior
// cards (the product's "characters"), with a scrubbed exit. Then a curved marquee, a
// scroll-revealed "how it works" flow, and a cinematic dark AI-Guardian beat. Frontend-only.
import { useRef } from "react";
import {
  Search, ShieldCheck, Compass, CalendarClock, Video, HeartHandshake, Star, ArrowRight, Check, Lock, Eye, Link2,
  GraduationCap, MessageCircle, Users, HelpCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MeshGradient } from "@paper-design/shaders-react";
import { gsap, MOTION_OK, SplitText, useGSAP } from "./motion/gsap.js";
import { Reveal, usePointerParallax } from "./motion/reveal.jsx";
import { usePathfinders } from "./state.jsx";
import { seniors, campusLabel } from "./data.js";
import { Avatar, Button } from "./ui.jsx";
import Marquee from "./Marquee.jsx";

const JOURNEY = [
  { icon: Compass, title: "Find a senior", desc: "Filter by campus, home state, language and what they are into." },
  { icon: CalendarClock, title: "Book around classes", desc: "Pick a 30-minute slot - we only show times outside their timetable." },
  { icon: Video, title: "Talk, chat or call", desc: "In your browser. Parents can join. AI Guardian screens every word." },
  { icon: HeartHandshake, title: "Keep a buddy", desc: "Rebook the same senior any time. When you join, they stay your buddy." },
];

const GUARDS = [
  { icon: Lock, title: "No contact details", desc: "Phone numbers and emails are blocked - even spelled out or split across messages." },
  { icon: Eye, title: "Every message screened", desc: "AI Guardian reads each line before it ever reaches a senior." },
  { icon: Link2, title: "One-time call links", desc: "Calls run in your browser; nothing is ever shared off-platform." },
];

// "What new students need to know" - the plain-language program explainer.
const KNOW = [
  { icon: GraduationCap, title: "Who you'll meet", desc: "Current SOT students — trained and verified — who were new here themselves just last year. Not staff, not a call centre." },
  { icon: MessageCircle, title: "What you can ask", desc: "Hostel and food, faculty, coding culture, safety, homesickness — the honest stuff, from someone who lived it." },
  { icon: Users, title: "Parents welcome", desc: "Parents can sit in on any call. Browse by home state and language so the conversation feels familiar." },
  { icon: ShieldCheck, title: "Free & protected", desc: "It costs nothing to talk. AI Guardian screens every message and no contact details are ever shared." },
];

const FAQ = [
  { q: "Is it really free?", a: "Yes — talking to a senior costs nothing. Pathfinders is run by the SOT Student Council." },
  { q: "Who sees my details?", a: "Seniors only ever see a first name, a city and your question. No phone numbers or emails cross the platform." },
  { q: "What if I don't know what to ask?", a: "Just say hello. Seniors are used to first-time nerves and will walk you through campus life." },
];

const FRONT = seniors.find((s) => s.id === "sneha") ?? seniors[0];
const BACK = seniors.find((s) => s.id === "aarav") ?? seniors[1];
const STACK = seniors.slice(0, 5);

const prefersReduced =
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

function HeroSeniorCard({ senior, variant, depth, onClick }) {
  return (
    <div
      data-float
      data-float-side={variant}
      data-depth={depth}
      className={`pf-hero-card pf-hero-card--${variant}`}
      onClick={onClick}
    >
      <div className="flex items-center gap-3">
        <span className="relative inline-flex">
          <Avatar name={senior.firstName} hue={senior.avatarHue} size={46} />
          <span className="pf-online-dot" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="font-bold" style={{ color: "var(--pf-ink)" }}>{senior.firstName}</span>
            <span className="inline-flex items-center gap-0.5 text-sm font-semibold" style={{ color: "var(--pf-ink)" }}>
              <Star size={13} fill="var(--pf-red)" stroke="var(--pf-red)" /> {senior.rating.toFixed(1)}
            </span>
          </div>
          <p className="truncate text-xs" style={{ color: "var(--pf-muted)" }}>
            {campusLabel(senior.campus)} · {senior.year}
          </p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {senior.languages.slice(0, 2).map((l) => (
          <span key={l} className="pf-chip">{l}</span>
        ))}
        <span className="pf-chip pf-chip--red">{senior.interest}</span>
      </div>
      <p className="mt-3 text-xs" style={{ color: "var(--pf-ink-2)" }}>“{senior.achievements[0]}”</p>
      <div className="mt-3.5 flex items-center justify-between">
        <span className="text-xs" style={{ color: "var(--pf-muted)" }}>{senior.openSlots} open slots</span>
        <span className="pf-btn pf-btn--primary pf-btn--sm">Book a call</span>
      </div>
    </div>
  );
}

export default function Landing() {
  const { openDrawer } = usePathfinders();
  const navigate = useNavigate();
  const goDiscover = () => navigate("/pathfinders/discover");
  const heroRef = useRef(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        const split = SplitText.create("[data-headline]", { type: "chars,words", mask: "words", wordsClass: "pf-word" });
        gsap.set("[data-intro]", { visibility: "visible" });

        const intro = gsap.timeline({ defaults: { ease: "power4.out" } });
        intro
          .from(split.chars, { yPercent: 118, duration: 1.05, stagger: 0.02 })
          .from("[data-copy] > *", { y: 24, autoAlpha: 0, duration: 0.85, stagger: 0.08 }, 0.55)
          .from("[data-float]", { scale: 0.72, autoAlpha: 0, duration: 0.85, stagger: 0.12, ease: "back.out(1.7)" }, 0.75);

        // Scrubbed exit: the headline sinks, the cards drift apart, the atmosphere lifts.
        gsap
          .timeline({ scrollTrigger: { trigger: heroRef.current, start: "top top", end: "bottom top", scrub: true }, defaults: { ease: "none" } })
          .to("[data-headline-wrap]", { yPercent: 26 }, 0)
          .to("[data-float-side='back']", { yPercent: -16 }, 0)
          .to("[data-float-side='front']", { yPercent: 14 }, 0)
          .to("[data-mesh]", { yPercent: 12, autoAlpha: 0.35 }, 0);

        return () => split.revert();
      });
    },
    { scope: heroRef },
  );

  usePointerParallax(heroRef);

  return (
    <div>
      {/* ---------- Hero ---------- */}
      <section ref={heroRef} className="pf-hero relative isolate overflow-hidden">
        <div data-mesh aria-hidden className="pf-mesh">
          <MeshGradient
            className="h-full w-full"
            colors={["#fff6f3", "#ffd9cf", "#ffb3a8", "#e31e24", "#ffe4c4"]}
            distortion={0.8}
            swirl={0.6}
            speed={prefersReduced ? 0 : 0.3}
          />
        </div>
        <div className="pf-grain" aria-hidden />

        <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-10 px-5 pb-24 pt-16 md:grid-cols-[1.06fr_0.94fr] md:pt-24">
          <div>
            <span data-intro className="pf-kicker">
              <span className="pf-live-dot" /> 5 seniors online now · AI-screened &amp; safe
            </span>

            <div data-headline-wrap className="mt-5">
              <h1 data-headline data-intro className="pf-display pf-hero-title" style={{ color: "var(--pf-ink)" }}>
                Talk to a senior who was <span className="pf-serif" style={{ color: "var(--pf-red)" }}>in your shoes</span> last year.
              </h1>
            </div>

            <div data-copy className="mt-6 max-w-xl">
              <p className="text-lg" style={{ color: "var(--pf-ink-2)" }}>
                Real SOT students - trained and verified - guide incoming students and parents through hostel,
                food, faculty and coding culture. One honest chat or call at a time.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Button variant="primary" size="lg" onClick={openDrawer}>
                  Talk to a Senior <ArrowRight size={18} />
                </Button>
                <Button variant="outline" size="lg" onClick={goDiscover}>
                  <Search size={18} /> Browse seniors
                </Button>
              </div>
              <div className="mt-8 flex items-center gap-4">
                <div className="flex items-center">
                  {STACK.map((s, i) => (
                    <span
                      key={s.id}
                      className="inline-flex rounded-full"
                      style={{ marginLeft: i === 0 ? 0 : -12, boxShadow: "0 0 0 2.5px var(--pf-surface)", zIndex: STACK.length - i }}
                    >
                      <Avatar name={s.firstName} hue={s.avatarHue} size={36} />
                    </span>
                  ))}
                </div>
                <p className="text-sm leading-tight" style={{ color: "var(--pf-ink-2)" }}>
                  <strong style={{ color: "var(--pf-ink)" }}>120 trained seniors</strong>
                  <br />across 2 campuses · 4.8★ average
                </p>
              </div>
              <p className="mt-6 inline-flex items-center gap-2 text-sm font-medium" style={{ color: "var(--pf-red-700)" }}>
                <ShieldCheck size={16} /> No phone numbers or emails ever cross the platform.
              </p>
            </div>
          </div>

          {/* Collage */}
          <div className="pf-stage hidden md:block">
            <div className="pf-stage-glow" data-depth="10" />
            <HeroSeniorCard senior={BACK} variant="back" depth={30} />
            <HeroSeniorCard senior={FRONT} variant="front" depth={48} onClick={goDiscover} />
            <span data-float data-float-side="back" data-depth="62" className="pf-float pf-float--pill">
              <span className="pf-live-dot" /> 5 seniors online now
            </span>
            <span data-float data-float-side="front" data-depth="72" className="pf-float pf-float--toast">
              <Check size={15} /> Booked · Today 6:00 pm
            </span>
          </div>
        </div>
      </section>

      {/* ---------- Curved marquee ---------- */}
      <Marquee />

      {/* ---------- About: what new students need to know ---------- */}
      <section id="program" className="scroll-mt-24">
        <Reveal className="mx-auto max-w-6xl px-5 py-16 md:py-24">
          <div className="grid gap-10 md:grid-cols-[0.92fr_1.08fr] md:gap-14">
            <div className="md:sticky md:top-24 md:self-start">
              <p data-reveal className="pf-eyebrow">New here? Start here</p>
              <h2 data-reveal className="pf-display mt-3 text-4xl" style={{ color: "var(--pf-ink)" }}>
                What SOT Pathfinders <span className="pf-serif" style={{ color: "var(--pf-red)" }}>actually is.</span>
              </h2>
              <p data-reveal className="mt-5 text-lg" style={{ color: "var(--pf-ink-2)" }}>
                Starting college is a leap — new city, new hostel, new everything. Pathfinders connects incoming
                students and parents with current SOT students who made that exact leap last year.
              </p>
              <p data-reveal className="mt-4" style={{ color: "var(--pf-ink-2)" }}>
                No brochures, no sales pitch — just honest answers from someone who's been there. Browse, book a
                30-minute chat or call, and get the real picture before day one.
              </p>
              <div data-reveal className="mt-7">
                <Button variant="primary" size="lg" onClick={goDiscover}>
                  <Search size={18} /> Browse seniors
                </Button>
              </div>
            </div>

            <div>
              <div className="grid gap-4 sm:grid-cols-2">
                {KNOW.map(({ icon: Icon, title, desc }) => (
                  <div data-reveal key={title} className="pf-card p-5">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: "var(--pf-red-50)", color: "var(--pf-red)" }}>
                      <Icon size={19} />
                    </span>
                    <h3 className="mt-3 font-bold" style={{ color: "var(--pf-ink)" }}>{title}</h3>
                    <p className="mt-1.5 text-sm" style={{ color: "var(--pf-muted)" }}>{desc}</p>
                  </div>
                ))}
              </div>

              <div data-reveal className="pf-card mt-4 p-6">
                <p className="pf-eyebrow">Good to know</p>
                <dl className="mt-3">
                  {FAQ.map(({ q, a }, i) => (
                    <div key={q} className={i === 0 ? "pb-3" : "border-t py-3 last:pb-0"} style={i === 0 ? undefined : { borderColor: "var(--pf-line)" }}>
                      <dt className="flex items-start gap-2 font-semibold" style={{ color: "var(--pf-ink)" }}>
                        <HelpCircle size={16} style={{ color: "var(--pf-red)", marginTop: 3, flexShrink: 0 }} /> {q}
                      </dt>
                      <dd className="mt-1 pl-6 text-sm" style={{ color: "var(--pf-ink-2)" }}>{a}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ---------- How it works ---------- */}
      <section className="pf-band">
        <Reveal className="mx-auto max-w-6xl px-5 py-16 md:py-20">
          <div className="mb-12 max-w-xl">
            <p data-reveal className="pf-eyebrow">How it works</p>
            <h2 data-reveal className="pf-display mt-3 text-4xl" style={{ color: "var(--pf-ink)" }}>
              From unsure to welcomed, in four steps.
            </h2>
          </div>
          <div className="pf-steps">
            {JOURNEY.map(({ icon: Icon, title, desc }, i) => (
              <div data-reveal key={title}>
                <div className="pf-step-num pf-display">{i + 1}</div>
                <div className="mt-4 flex items-center gap-2">
                  <Icon size={17} style={{ color: "var(--pf-red)" }} />
                  <h3 className="font-bold" style={{ color: "var(--pf-ink)" }}>{title}</h3>
                </div>
                <p className="mt-1.5 text-sm" style={{ color: "var(--pf-muted)" }}>{desc}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* ---------- Cinematic AI-Guardian beat ---------- */}
      <section className="pf-dark">
        <div className="pf-dark-glow" aria-hidden />
        <div className="pf-grain" aria-hidden />
        <Reveal className="relative z-10 mx-auto max-w-5xl px-5 py-24 text-center md:py-32">
          <span data-reveal className="inline-flex items-center gap-2 text-sm font-semibold tracking-[0.15em]" style={{ color: "#ff9ea1" }}>
            <ShieldCheck size={16} /> AI GUARDIAN
          </span>
          <h2
            data-reveal
            className="pf-display mx-auto mt-5 max-w-3xl"
            style={{ color: "#fff", fontSize: "clamp(2.2rem, 1.5rem + 2.6vw, 3.9rem)", lineHeight: 0.98 }}
          >
            Your family's details stay <span className="pf-serif" style={{ color: "#ff5a60" }}>yours.</span>
          </h2>
          <p data-reveal className="mx-auto mt-5 max-w-2xl text-lg" style={{ color: "rgba(255,255,255,0.72)" }}>
            Seniors only ever see a first name, a city and a question. Every call runs on a one-time link, and
            nothing a parent shares ever leaves the platform.
          </p>
          <div data-reveal className="mt-9 flex justify-center">
            <Button variant="primary" size="lg" onClick={openDrawer}>
              Talk to a Senior <ArrowRight size={18} />
            </Button>
          </div>
          <div className="mx-auto mt-14 grid max-w-3xl gap-4 text-left sm:grid-cols-3">
            {GUARDS.map(({ icon: Icon, title, desc }) => (
              <div data-reveal key={title} className="pf-guard-card">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full" style={{ background: "rgba(227,30,36,0.18)", color: "#ff9ea1" }}>
                  <Icon size={17} />
                </span>
                <h3 className="mt-3 font-bold" style={{ color: "#fff" }}>{title}</h3>
                <p className="mt-1.5 text-sm" style={{ color: "rgba(255,255,255,0.6)" }}>{desc}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>
    </div>
  );
}
