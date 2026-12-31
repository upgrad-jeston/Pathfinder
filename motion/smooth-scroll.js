// SOT Pathfinders - portal smooth scroll. Lenis drives the window scroll and GSAP's
// ticker drives Lenis, so every scrubbed ScrollTrigger scene stays in step (the house
// pattern from the WinGrid CRM site). Reduced-motion visitors keep native scroll. While
// the portal owns the viewport the native page scrollbar is hidden, then restored on leave.
import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, MOTION_OK, ScrollTrigger } from "./gsap.js";

let active = null; // the running Lenis, if any

/** Jump to the top at once. Lenis has to be told too: if it is still gliding from the last
    swipe, it would carry on and pull the new page back down. */
export function jumpToTop() {
  active?.scrollTo(0, { immediate: true, force: true });
  window.scrollTo(0, 0);
}

export function useSmoothScroll() {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("pf-scroll-lock");

    // Reduced motion: keep native scrolling.
    if (!window.matchMedia(MOTION_OK).matches) {
      return () => root.classList.remove("pf-scroll-lock");
    }

    // naiveDimensions reads the live page height, so moving to a longer page (or opening an
    // FAQ) can never leave the scroll stuck at the previous page's end.
    const lenis = new Lenis({ naiveDimensions: true, autoRaf: false, lerp: 0.11 });
    active = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    ScrollTrigger.refresh();

    // Reveal positions also depend on page height: recalculate when the content resizes.
    let timer;
    const resized = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(() => ScrollTrigger.refresh(), 150);
    });
    const content = document.querySelector(".pf-root");
    if (content) resized.observe(content);

    return () => {
      clearTimeout(timer);
      resized.disconnect();
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      active = null;
      root.classList.remove("pf-scroll-lock");
    };
  }, []);
}
