// SOT Pathfinders - a curved ribbon of phrases that travel along the bend, looping
// seamlessly. Ported from the WinGrid CRM site (src/components/site/ticker.tsx): a single
// SVG textPath, three copies of the word set, one animated by exactly one set's width so
// the loop is invisible. Gated behind MOTION_OK; reduced-motion visitors get a still ribbon.
import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "./motion/gsap.js";

const PARTS = [
  "Talk to a senior who was there last year",
  "Ask anything",
  "Book around their classes",
  "Parents can join the call",
  "AI Guardian screens every word",
  "No contact details, ever",
];

const BEND = "M-120 214C160 60 440 44 740 128S1300 226 1560 58";
const STAR = "\u00a0\u00a0\u00a0\u2726\u00a0\u00a0\u00a0";
const nbsp = (s) => s.replaceAll(" ", "\u00a0");

export default function Marquee() {
  const root = useRef(null);

  useGSAP(
    (_, contextSafe) => {
      const start = contextSafe?.(() => {
        gsap.matchMedia().add(MOTION_OK, () => {
          const set = root.current?.querySelector("[data-set]");
          const track = root.current?.querySelector("[data-track]");
          if (!set || !track) return;
          // Moving by exactly one set of words makes the loop seamless.
          gsap.fromTo(
            track,
            { attr: { startOffset: 0 } },
            { attr: { startOffset: -set.getComputedTextLength() }, duration: 46, ease: "none", repeat: -1 },
          );
        });
      });
      // Measure only once the display font has loaded, or the width is wrong.
      document.fonts?.ready.then(() => root.current && start?.());
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-label="What SOT Pathfinders is" className="pf-ribbon relative z-10 overflow-hidden">
      <p className="sr-only">{PARTS.join(", ")}</p>
      <svg viewBox="0 28 1440 216" className="relative left-1/2 block w-full min-w-[920px] -translate-x-1/2" fill="none" aria-hidden>
        <path d={BEND} stroke="var(--pf-red)" strokeWidth="78" />
        <path id="pf-ribbon-path" d={BEND} />
        <text dy="0.34em" fill="#fff" fontSize="31" fontWeight="600" letterSpacing="-0.4">
          <textPath href="#pf-ribbon-path" startOffset="0" data-track>
            {[0, 1, 2].map((copy) => (
              <tspan key={copy} data-set={copy === 0 ? "" : undefined}>
                {PARTS.map((part) => (
                  <tspan key={part}>
                    {nbsp(part)}
                    <tspan fill="#ffd9cf">{STAR}</tspan>
                  </tspan>
                ))}
              </tspan>
            ))}
          </textPath>
        </text>
      </svg>
    </section>
  );
}
