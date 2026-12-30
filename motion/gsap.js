// SOT Pathfinders - GSAP registrar. SplitText and ScrollTrigger are free and bundled
// in gsap 3.13+. Animations are only ever added inside MOTION_OK (matchMedia), so
// reduced-motion visitors get the finished page with no motion. This mirrors the house
// pattern from the WinGrid CRM marketing site (src/components/site/gsap.ts).
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/** Motion runs only for visitors who have not asked to reduce it. */
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";

export { gsap, ScrollTrigger, SplitText, useGSAP };
