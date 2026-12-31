// SOT Pathfinders - landing: a hero with a group photo of bookable seniors, how it works
// shown as working product scenes, the journey to day one, how AI Guardian keeps chats safe, and common questions.
import { useRef } from "react";
import { ArrowRight, Check, Lock, Eye, Link2, Mic, Video, PhoneOff, Plus, ShieldAlert, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { gsap, MOTION_OK, useGSAP } from "./motion/gsap.js";
import { Reveal } from "./motion/reveal.jsx";
import { usePathfinders } from "./state.jsx";
import { seniors } from "./data.js";
import { DAYS, formatTime, slotsForDay } from "./slots.js";
import { Button, Logo, Wave } from "./ui.jsx";
import { Avatar, Figure, Portrait } from "./Portrait.jsx";

const GUARDS = [
  { icon: Lock, title: "Phone numbers and emails hidden" },
  { icon: Eye, title: "Every message screened" },
  { icon: Link2, title: "One-time call links" },
];

const FAQ = [
  { q: "Is it really free?", a: "Yes. Talking to a senior costs nothing. Pathfinders is run by the SOT Student Council." },
  { q: "Who sees my details?", a: "Seniors only ever see a first name, a city and your question. No phone numbers or emails cross the platform." },
  { q: "What if I don't know what to ask?", a: "Just say hello. Seniors are used to first-time nerves and will walk you through campus life." },
];

const LEAF = <svg viewBox="0 0 40 40"><path d="M2 2C26 2 38 14 38 38C14 38 2 26 2 2Z" fill="currentColor" /></svg>;
const SPARK = <svg viewBox="0 0 40 40"><path d="M20 1C22 14 26 18 39 20C26 22 22 26 20 39C18 26 14 22 1 20C14 18 18 14 20 1Z" fill="currentColor" /></svg>;
const WAVE = <svg viewBox="0 0 90 24"><path d="M4 16C12 2 20 2 28 12S44 22 52 12S68 2 86 14" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" /></svg>;
const DOODLES = [["leaf", LEAF], ["spark", SPARK], ["spark2", SPARK], ["wave", WAVE]];

// The group photo: two at the back in dark clothes, five in front in light ones, so every face
// is clear. Places are set in pathfinders.css (.pf-group). `cloth` is [colour, shade].
const DARK = ["#5c0f1a", "#450a13"];
const GROUP = [
  { id: "karthik", cloth: DARK }, { id: "aarav", cloth: DARK },
  { id: "meera", cloth: ["#ffc4c8", "#eba6ad"] }, { id: "ananya" },
  { id: "rohan", arm: -1, cloth: ["#a9cff2", "#84b3de"] }, { id: "arjun", arm: 1, cloth: ["#a9cff2", "#84b3de"] },
  { id: "sneha", cloth: ["#fff4e0", "#f0dcb8"] },
];

function Hero() {
  const { openSenior } = usePathfinders();
  const navigate = useNavigate();
  const root = useRef(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap.from("[data-copy] > *", { y: 28, autoAlpha: 0, duration: 0.9, stagger: 0.08, ease: "power3.out" });
        gsap.from("[data-person]", { yPercent: 70, autoAlpha: 0, duration: 0.9, stagger: 0.07, ease: "back.out(1.3)", delay: 0.2, clearProps: "transform" });
        gsap.from("[data-doodle]", { scale: 0, autoAlpha: 0, duration: 0.6, stagger: 0.07, ease: "back.out(2)", delay: 0.8, clearProps: "transform" });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="pf-hero">
      <div className="pf-wrap pf-hero-copy" data-copy>
        <h1>Talk to a senior who was in your shoes last year.</h1>
        <div>
          <p>
            Real SOT students, trained and verified, guide new students and parents through hostel, food,
            faculty and coding culture. <span>Pick a person, pick a time, and talk.</span>
          </p>
          <div className="pf-actions">
            <Button size="lg" variant="white" onClick={() => navigate("/pathfinders/discover")}>Browse seniors <ArrowRight size={19} /></Button>
            <Button variant="clear" size="lg" onClick={() => document.getElementById("how")?.scrollIntoView({ behavior: "smooth" })}>How it works</Button>
          </div>
        </div>
      </div>

      <div className="pf-scatter">
        <b data-doodle className="pf-say" aria-hidden="true">Ask me anything!</b>
        {DOODLES.map(([name, shape]) => <i key={name} data-doodle className={`pf-doodle-${name}`} aria-hidden="true">{shape}</i>)}
      </div>
      <div className="pf-group" role="group" aria-label="Seniors you can book">
        {GROUP.map(({ id, ...look }) => {
          const senior = seniors.find((s) => s.id === id);
          return (
            <button key={id} data-person className={`pf-group-${id}`} onClick={() => openSenior(id)} aria-label={`Book ${senior.firstName} from ${senior.homeState}`}>
              <Figure id={id} {...look} />
            </button>
          );
        })}
      </div>
      <Wave />
    </section>
  );
}

function FindScene() {
  return (
    <div className="pf-scene pf-scene--find" aria-hidden="true">
      <div className="pf-scene-chips"><span>Malayalam <Check size={14} /></span><span>Bengaluru <Check size={14} /></span></div>
      <div className="pf-scene-people">{["ananya", "sneha", "meera"].map((id) => <Portrait key={id} id={id} className={id === "sneha" ? "on" : ""} />)}</div>
    </div>
  );
}

function BookScene() {
  const slots = slotsForDay("sneha", DAYS[1]);
  const pick = slots.find((s) => s.free);
  return (
    <div className="pf-scene" aria-hidden="true">
      <div className="pf-ticketlet">
        <p><Avatar id="sneha" size={46} online /><span><strong>Sneha</strong><small>Tomorrow evening</small></span></p>
        <div>{slots.slice(0, 6).map((s) => <span key={s.at} className={s === pick ? "on" : s.free ? "" : "off"}>{formatTime(s.at)}</span>)}</div>
      </div>
    </div>
  );
}

function CallScene() {
  return (
    <div className="pf-scene pf-scene--call" aria-hidden="true">
      <Portrait id="priya" /><Portrait id="karthik" />
      <div><span><Mic size={18} /></span><span><Video size={18} /></span><span className="end"><PhoneOff size={18} /></span></div>
    </div>
  );
}

function BuddyScene() {
  return (
    <div className="pf-scene pf-scene--buddy" aria-hidden="true">
      <Portrait id="rohan" />
      <div><p className="me">Reached the hostel!</p><p>Meet me at the gate. I'll walk you over.</p></div>
    </div>
  );
}

const STEPS = [
  { scene: FindScene, title: "Find your match", desc: "By home state, language or campus." },
  { scene: BookScene, title: "Pick a time", desc: "30 minutes, whenever they're free." },
  { scene: CallScene, title: "Talk face to face", desc: "In your browser. Parents can join." },
  { scene: BuddyScene, title: "Keep a buddy", desc: "Your senior stays with you after you join." },
];

function Steps() {
  const root = useRef(null);
  useGSAP(
    () => {
      // As each card slides over the pile, the ones beneath step back a little.
      gsap.matchMedia().add(`${MOTION_OK} and (min-height: 581px)`, () => {
        const items = gsap.utils.toArray("li", root.current);
        items.slice(0, -1).forEach((item, i) => {
          gsap.to(item.firstElementChild, {
            scale: 1 - (items.length - 1 - i) * 0.025,
            ease: "none",
            scrollTrigger: { trigger: items[i + 1], start: "top 85%", end: "top 15%", scrub: true },
          });
        });
      });
    },
    { scope: root },
  );
  return (
    <section id="how" ref={root} className="pf-section pf-how">
      <div className="pf-wrap">
        <h2>From unsure to welcomed, in four steps</h2>
        <ol className="pf-steps">
          {STEPS.map(({ scene: Scene, title, desc }, i) => (
            <li key={title} style={{ "--i": i }}>
              <div className="pf-step">
                <div className="pf-step-copy"><span aria-hidden="true">{i + 1}</span><div><h3>{title}</h3><p>{desc}</p></div></div>
                <Scene />
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

// The road to day one. Every stop sits on the road at [x, y] of the wide and tall drawings.
const JOURNEY = [
  {
    title: "You get in", desc: "New city, new hostel, new everything.", wide: [330, 170], tall: [90, 100],
    art: <span className="pf-letter"><Logo /><strong>You're in!</strong><i /><i /><i /></span>,
  },
  {
    title: "You ask a senior", desc: "They made the same leap last year.", wide: [930, 620], tall: [270, 410],
    art: <><Portrait id="sneha" /><span className="pf-stop-note">Ask me anything</span></>,
  },
  {
    title: "Your parents join", desc: "They hear the honest answers too.", wide: [290, 960], tall: [90, 700],
    art: <><Portrait id="karthik" /><span className="pf-stop-note"><Video size={16} /> Mom joined</span></>,
  },
  {
    title: "Day one", desc: "You already know someone here.", wide: [900, 1330], tall: [270, 1000],
    art: <><Portrait id="rohan" /><span className="pf-stop-note">You made it!</span></>,
  },
];

// One leg per stop: leg n ends at stop n, and starts where the previous leg ended.
const ROADS = {
  wide: {
    size: [1200, 1460], start: [-160, 70],
    legs: [
      "C40 20 330 0 330 170",
      "C330 320 480 380 640 370 C800 360 800 520 700 520 C610 520 620 390 760 390 C880 390 930 470 930 620",
      "C930 800 760 805 560 790 C380 777 290 830 290 960",
      "C290 1130 470 1155 620 1130 C800 1100 900 1130 900 1330",
    ],
  },
  tall: {
    size: [360, 1090], start: [-40, 16],
    legs: [
      "C40 6 90 30 90 100",
      "C90 220 130 250 200 245 C270 240 270 320 215 320 C165 320 170 255 240 258 C268 259 270 310 270 410",
      "C270 560 90 540 90 700",
      "C90 850 270 830 270 1000",
    ],
  },
};
const ROAD_UNITS = 5000; // GSAP rounds dash offsets to whole px, so the drawn length needs fine units
const roadPath = ({ start, legs }, count = legs.length) => `M${start} ${legs.slice(0, count).join(" ")}`;

function Road({ kind }) {
  const road = ROADS[kind];
  const d = roadPath(road);
  return (
    <svg className={`pf-road is-${kind}`} viewBox={`0 0 ${road.size.join(" ")}`} aria-hidden="true">
      <path d={d} />
      <path d={d} className="pf-road-drawn" pathLength={ROAD_UNITS} />
    </svg>
  );
}

/** Draws the road so its tip keeps pace with the scroll, popping each stop in as it arrives. */
function driveRoad(root, kind) {
  const road = ROADS[kind];
  const drawn = root.querySelector(`.is-${kind} .pf-road-drawn`);
  const probe = document.createElementNS("http://www.w3.org/2000/svg", "path");
  const lengthTo = (count) => {
    probe.setAttribute("d", roadPath(road, count));
    return probe.getTotalLength();
  };
  const total = lengthTo(road.legs.length);
  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: root.querySelector(".pf-journey"), start: "top 72%", end: "bottom 72%", scrub: 0.5 },
  });
  tl.set(drawn, { strokeDasharray: `${ROAD_UNITS} ${ROAD_UNITS * 1.1}`, strokeDashoffset: ROAD_UNITS }, 0);
  let at = 0;
  root.querySelectorAll(".pf-journey li").forEach((stop, i) => {
    const y = JOURNEY[i][kind][1];
    tl.to(drawn, { strokeDashoffset: ROAD_UNITS * (1 - lengthTo(i + 1) / total), duration: y - at }, at);
    const pop = road.size[1] * 0.07;
    tl.from(stop.querySelector(".pf-stop"), { scale: 0.5, autoAlpha: 0, duration: pop, ease: "back.out(1.6)" }, Math.max(0, y - pop));
    tl.from(stop.querySelector("h3").parentNode, { y: 26, autoAlpha: 0, duration: pop, ease: "power2.out" }, Math.max(0, y - pop * 0.7));
    at = y;
  });
  tl.set({}, {}, road.size[1]);
}

function Journey() {
  const root = useRef(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${MOTION_OK} and (min-width: 761px)`, () => driveRoad(root.current, "wide"));
      mm.add(`${MOTION_OK} and (max-width: 760px)`, () => driveRoad(root.current, "tall"));
    },
    { scope: root },
  );
  const place = (kind, [x, y]) => ({ [`--${kind}-x`]: `${(x / ROADS[kind].size[0]) * 100}%`, [`--${kind}-y`]: `${(y / ROADS[kind].size[1]) * 100}%` });
  return (
    <section ref={root} className="pf-section pf-about">
      <div className="pf-wrap">
        <h2>Your journey to day one</h2>
        <div className="pf-journey">
          <Road kind="wide" />
          <Road kind="tall" />
          <ol>
            {JOURNEY.map(({ title, desc, art, wide, tall }) => (
              <li key={title} style={{ ...place("wide", wide), ...place("tall", tall) }}>
                <div className="pf-stop-at" aria-hidden="true"><div className="pf-stop">{art}</div></div>
                <div className="pf-stop-text"><div><h3>{title}</h3><p>{desc}</p></div></div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export default function Landing() {
  return (
    <>
      <Hero />

      <Steps />

      <Journey />

      <section className="pf-section pf-guardian">
        <Reveal className="pf-wrap">
          <div className="pf-guardian-copy">
            <h2 data-reveal>Your family's details stay yours</h2>
            <p data-reveal>Seniors only see a first name, a city and your question.</p>
            <ul>
              {GUARDS.map(({ icon: Icon, title }) => (
                <li key={title} data-reveal><Icon size={21} />{title}</li>
              ))}
            </ul>
          </div>
          <div className="pf-guard-demo" data-reveal role="img" aria-label="Example chat where AI Guardian hides a phone number before a senior sees it">
            <div className="pf-guard-demo-top"><Avatar id="ananya" size={42} online /><strong>Ananya</strong><span><ShieldCheck size={16} /> Guardian on</span></div>
            <p className="them">Ask me about hostel life.</p>
            <p className="me">My number is <i>98765 43210</i></p>
            <p className="alert"><ShieldAlert size={17} /> Hidden by AI Guardian</p>
          </div>
        </Reveal>
      </section>

      <section className="pf-section">
        <Reveal className="pf-wrap pf-faq">
          <h2 data-reveal>Good to know</h2>
          <div data-reveal>
            {FAQ.map(({ q, a }, i) => (
              <details key={q} open={i === 0}><summary>{q}<Plus size={22} /></summary><p>{a}</p></details>
            ))}
          </div>
        </Reveal>
      </section>
    </>
  );
}
