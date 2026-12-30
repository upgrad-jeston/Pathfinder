// SOT Pathfinders - portal smooth scroll. Lenis drives the window scroll and GSAP's
// ticker drives Lenis, so every scrubbed ScrollTrigger scene stays in step (the house
// pattern from the WinGrid CRM site). Reduced-motion visitors keep native scroll. While
// the portal owns the viewport the native page scrollbar is hidden, then restored on leave.
import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, MOTION_OK, ScrollTrigger } from "./gsap.js";

export function useSmoothScroll() {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("pf-scroll-lock");

    // Reduced motion: no smooth scroll, no reveal pre-hiding - the page is simply done.
    if (!window.matchMedia(MOTION_OK).matches) {
      return () => root.classList.remove("pf-scroll-lock");
    }

    root.classList.add("pf-motion");
    const lenis = new Lenis({ autoRaf: false, lerp: 0.11, anchors: { offset: -90 } });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    ScrollTrigger.refresh();

    return () => {
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      root.classList.remove("pf-scroll-lock", "pf-motion");
    };
  }, []);
}
