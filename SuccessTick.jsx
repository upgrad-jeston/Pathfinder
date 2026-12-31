// SOT Pathfinders - the "success" tick: a loading ring turns into a green badge, the tick draws
// itself and eight short lines burst outwards. Redrawn from the supplied Lottie file
// (success.json, frames 25 to 69 at 30fps) with its own shapes, timings and easing, so no
// animation player is needed. Without motion it is simply the finished badge.
import { useRef } from "react";
import { CustomEase } from "gsap/CustomEase";
import { gsap, MOTION_OK, useGSAP } from "./motion/gsap.js";

gsap.registerPlugin(CustomEase);

const GREEN = "#00c985";
const BADGE = "M49.7 -183.9L75.9 -160.9C78 -159.1 80.5 -157.8 83.1 -157.2L117.3 -149.7C122.5 -148.5 126.9 -144.8 128.8 -139.8L141.3 -107.2C142.3 -104.7 143.9 -102.5 146 -100.7L172.7 -78.3C176.9 -74.8 179 -69.5 178.4 -64.1L174.3 -29.6C173.9 -26.9 174.3 -24.1 175.4 -21.6L188.6 10.6C190.6 15.6 190 21.3 187 25.7L167.2 54.4C165.7 56.6 164.7 59.2 164.5 61.9L161.2 96.5C160.6 101.9 157.4 106.7 152.7 109.2L121.8 125.4C119.4 126.7 117.3 128.5 115.8 130.8L96.7 159.9C93.8 164.4 88.7 167.1 83.3 167.1L48.4 167.2C45.7 167.2 43 167.9 40.6 169.2L10.1 186.1C5.4 188.7 -0.4 188.8 -5.2 186.3L-36.2 170.1C-38.6 168.9 -41.3 168.3 -44 168.3L-78.9 169.1C-84.3 169.3 -89.5 166.7 -92.6 162.2L-112.5 133.6C-114 131.4 -116.1 129.6 -118.6 128.4L-149.9 113C-154.8 110.6 -158.1 105.9 -158.8 100.6L-163.1 66C-163.5 63.3 -164.5 60.8 -166.1 58.6L-186.7 30.4C-189.9 26.1 -190.6 20.4 -188.7 15.3L-176.4 -17.2C-175.5 -19.7 -175.2 -22.5 -175.6 -25.2L-180.7 -59.6C-181.5 -64.9 -179.5 -70.3 -175.5 -73.9L-149.4 -97C-147.4 -98.8 -145.8 -101.1 -144.9 -103.7L-133.4 -136.5C-131.6 -141.6 -127.4 -145.4 -122.1 -146.7L-88.2 -155.1C-85.6 -155.7 -83.2 -157 -81.2 -158.9L-55.6 -182.6C-51.7 -186.2 -46.1 -187.7 -40.8 -186.4L-6.9 -178.1C-4.2 -177.5 -1.5 -177.5 1.2 -178.2L34.8 -187.3C40.1 -188.8 45.7 -187.5 49.7 -183.9Z";
// Each line runs from its inner end to its outer end.
const BURST = [[72, 292.5, 13, 292.5], [511.5, 292, 570.5, 292], [292, 512, 292, 571], [291.5, 72.5, 291.5, 13.5], [136.5, 447.8, 94.8, 489.5], [447, 136.7, 488.7, 95], [136.2, 137, 94.5, 95.3], [447.3, 447.5, 489, 489.2]];

const bezier = (...p) => CustomEase.create(null, p.join(","));

/** Shows only the part of a path between two points (0 to 1), like a Lottie trim. */
const trim = (el, { from, to }) => {
  el.style.strokeDasharray = `${Math.max(0, to - from)} 2`;
  el.style.strokeDashoffset = -from;
};

export default function SuccessTick() {
  const root = useRef(null);
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        const q = gsap.utils.selector(root);
        const at = (frame) => (frame - 25) / 30;
        const tl = gsap.timeline();
        const [ring] = q("[data-ring]");
        const [tick] = q("[data-tick]");
        const lines = q("[data-burst] line");
        const r = { from: 0, to: 0 };
        const t = { from: 0, to: 0 };
        const b = { from: 0, to: 1 };
        const span = (state, els, vars, start, end, ease) =>
          tl.to(state, { ...vars, duration: (end - start) / 30, ease, onUpdate: () => els.forEach((el) => trim(el, state)) }, at(start));

        gsap.set(ring, { opacity: 1 });
        [[ring, r], [tick, t]].forEach(([el, state]) => trim(el, state));
        span(r, [ring], { to: 1 }, 25, 39, bezier(0.829, 0, 0.333, 1));
        span(r, [ring], { from: 1 }, 36, 50, bezier(0.655, 0, 0.089, 1));
        tl.set(ring, { opacity: 0 }, at(50));

        gsap.set(q("[data-badge]"), { scale: 0, transformOrigin: "50% 50%" });
        tl.to(q("[data-badge]"), { scale: 1.16, duration: 11 / 30, ease: bezier(0.333, 0, 0.046, 1) }, at(50));
        tl.to(q("[data-badge]"), { scale: 1, duration: 6 / 30, ease: bezier(0.333, 0.032, 0.019, 1) }, at(61));

        gsap.set(tick, { opacity: 0 });
        tl.set(tick, { opacity: 1 }, at(54));
        span(t, [tick], { to: 1 }, 54, 62, bezier(0.333, 0, 0.35, 1));
        span(t, [tick], { to: 0.94 }, 62, 66, bezier(0.333, 0, 0.032, 1));

        gsap.set(q("[data-burst]"), { scale: 0.86, svgOrigin: "300 300" });
        tl.to(q("[data-burst]"), { opacity: 1, duration: 2 / 30, ease: "none" }, at(54));
        tl.to(q("[data-burst]"), { scale: 0.94, duration: 8 / 30, ease: "none" }, at(54));
        span(b, lines, { from: 1 }, 58, 76, bezier(0.333, 0, 0, 1));
        tl.set(q("[data-burst]"), { opacity: 0 }, at(76));
      });
    },
    { scope: root },
  );

  return (
    <svg ref={root} className="pf-tick" viewBox="0 0 600 600" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle data-ring cx="301.9" cy="289.9" r="183.9" transform="rotate(-90 301.9 289.9)" pathLength="1" stroke="#e4e4e4" strokeWidth="20" opacity="0" />
      <g transform="translate(300 300)"><path data-badge d={BADGE} fill={GREEN} /></g>
      <path data-tick d="M215.1 300.7 271.3 356.8 384.9 243.2" pathLength="1" stroke="#fff" strokeWidth="21" />
      <g data-burst opacity="0" stroke={GREEN} strokeWidth="12">
        {BURST.map(([x1, y1, x2, y2]) => <line key={`${x1} ${y1}`} x1={x1} y1={y1} x2={x2} y2={y2} pathLength="1" />)}
      </g>
    </svg>
  );
}
