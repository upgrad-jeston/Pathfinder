// SOT Pathfinders - scroll reveal + pointer parallax, ported from the WinGrid CRM site
// (src/components/site/reveal.tsx + hero pointer-move). Both are gated behind MOTION_OK
// so reduced-motion visitors get the finished, still page.
import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "./gsap.js";

/** Lifts its [data-reveal] children into place, one after another, the first time seen. */
export function Reveal({ children, className, style }) {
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
    <div ref={root} className={className} style={style}>
      {children}
    </div>
  );
}

/** Moves every [data-depth] descendant toward the cursor by its depth (desktop + hover). */
export function usePointerParallax(scopeRef) {
  useGSAP(
    () => {
      gsap.matchMedia().add(`${MOTION_OK} and (hover: hover) and (min-width: 1024px)`, () => {
        const layers = gsap.utils.toArray("[data-depth]", scopeRef.current).map((el) => ({
          depth: Number(el.dataset.depth),
          x: gsap.quickTo(el, "x", { duration: 0.9, ease: "power3" }),
          y: gsap.quickTo(el, "y", { duration: 0.9, ease: "power3" }),
        }));
        if (!layers.length) return;
        const move = (event) => {
          const dx = event.clientX / window.innerWidth - 0.5;
          const dy = event.clientY / window.innerHeight - 0.5;
          layers.forEach((layer) => {
            layer.x(dx * layer.depth);
            layer.y(dy * layer.depth);
          });
        };
        const el = scopeRef.current;
        el?.addEventListener("pointermove", move);
        return () => el?.removeEventListener("pointermove", move);
      });
    },
    { scope: scopeRef },
  );
}
