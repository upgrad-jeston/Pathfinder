// SOT Pathfinders - scroll reveal. Runs only inside MOTION_OK, so reduced-motion visitors get the
// finished, still page.
import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "./gsap.js";

/** Lifts its [data-reveal] children into place, one after another, the first time seen. */
export function Reveal({ children, className }) {
  const root = useRef(null);
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap.from("[data-reveal]", {
          y: 42,
          autoAlpha: 0,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.09,
          scrollTrigger: { trigger: root.current, start: "top 80%", once: true },
        });
      });
    },
    { scope: root },
  );
  return (
    <div ref={root} className={className}>
      {children}
    </div>
  );
}
