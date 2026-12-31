// SOT Pathfinders - shared UI primitives. Styling lives in pathfinders.css as .pf-* classes.
import { Star } from "lucide-react";

export function Button({ variant = "primary", size, className = "", type = "button", ...rest }) {
  const classes = ["pf-btn", `pf-btn--${variant}`, size && `pf-btn--${size}`, className].filter(Boolean).join(" ");
  return <button type={type} className={classes} {...rest} />;
}

export function Stars({ rating }) {
  return (
    <span className="pf-stars">
      <Star size={15} fill="currentColor" stroke="currentColor" aria-hidden="true" />
      <span className="sr-only">Rated </span>{rating.toFixed(1)}
    </span>
  );
}

export function Online() {
  return <span className="pf-online"><i /> Online now</span>;
}

// Brand logo from Figma: two people joined, then the name. It takes the text colour around it, so it is
// white on red and dark on white. The mark is logo-mark.svg; the tab icon in index.html is the same mark in red.
export const Logo = () => <span className="pf-logo"><i /><span>Pathfinder</span></span>;

// White wavy edge for the red areas. One long wave (60 crests) rather than a repeated tile, so no seams show.
const WAVE = `M0 -4V10${"q20.5 12 41 0t41 0".repeat(60)}V-4Z`;
export const Wave = () => <svg className="pf-wave" width="4920" height="17" viewBox="0 0 4920 17" aria-hidden="true"><path d={WAVE} fill="#fff" /></svg>;
