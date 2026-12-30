// SOT Pathfinders - smooth scrolling for the portal. Lenis is attached to the portal's
// own scroll container (.pf-root), not the window, so it coexists with the rest of the LMS.
// Self-disables when the user prefers reduced motion.
import { useEffect } from "react";
import Lenis from "lenis";

const EASE_OUT_EXPO = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

export function useLenis(wrapperRef) {
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      wrapper,
      content: wrapper.firstElementChild ?? wrapper,
      duration: 1.1,
      easing: EASE_OUT_EXPO,
      smoothWheel: true,
      touchMultiplier: 1.3,
    });

    let frame = requestAnimationFrame(function raf(time) {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    });

    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
    };
  }, [wrapperRef]);
}
