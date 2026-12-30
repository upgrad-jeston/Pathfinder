// SOT Pathfinders - shared UI primitives (Reutility). Styling lives in pathfinders.css
// as .pf-* classes; these components add structure, variants and accessibility.
import { Star } from "lucide-react";

export function Button({ variant = "primary", size, className = "", type = "button", ...rest }) {
  const classes = [
    "pf-btn",
    `pf-btn--${variant}`,
    size ? `pf-btn--${size}` : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");
  return <button type={type} className={classes} {...rest} />;
}

export function Chip({ children, tone, className = "" }) {
  return (
    <span className={`pf-chip ${tone === "red" ? "pf-chip--red" : ""} ${className}`}>{children}</span>
  );
}

// Deterministic initial avatar tinted by the senior's hue. Optional red ring
// (focal "character" treatment) and a green status dot for online availability.
export function Avatar({ name, hue = 0, size = 48, online = false, ring = false }) {
  const initial = String(name ?? "?").trim().charAt(0).toUpperCase();
  const node = (
    <span
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        background: `linear-gradient(145deg, hsl(${hue} 68% 54%), hsl(${hue} 70% 42%))`,
        fontSize: size * 0.4,
      }}
      className="inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white shadow-sm"
    >
      {initial}
    </span>
  );
  if (!online && !ring) return node;
  return (
    <span className={`pf-avatar-wrap ${ring ? "pf-avatar-ring" : ""}`}>
      {node}
      {online && <span className="pf-online-dot" aria-hidden="true" />}
    </span>
  );
}

export function Stars({ rating }) {
  return (
    <span className="inline-flex items-center gap-1 font-semibold" style={{ color: "var(--pf-ink)" }}>
      <Star size={15} className="-mt-px" fill="var(--pf-red)" stroke="var(--pf-red)" />
      {rating.toFixed(1)}
    </span>
  );
}

export function Eyebrow({ children, className = "" }) {
  return <p className={`pf-eyebrow ${className}`}>{children}</p>;
}

// Atmospheric page-header band: eyebrow + Bricolage title + optional lede/actions.
// Calm by design (a daily tool, not a hero) - motion is left to the page.
export function PageHeader({ eyebrow, title, children }) {
  return (
    <header className="pf-pagehead pf-grain">
      <div className="mx-auto max-w-6xl px-5 py-10 sm:py-14">
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h1 className="pf-display pf-pagehead-title mt-2" style={{ color: "var(--pf-ink)" }}>
          {title}
        </h1>
        {children && <div className="mt-4">{children}</div>}
      </div>
    </header>
  );
}

// Slim availability meter (open slots out of a weekly max). Decorative; the
// numeric label beside it carries the information for assistive tech.
export function Meter({ value = 0, max = 25, className = "" }) {
  const pct = Math.max(6, Math.min(100, Math.round((value / max) * 100)));
  return (
    <span className={`pf-meter ${className}`} aria-hidden="true">
      <i style={{ width: `${pct}%` }} />
    </span>
  );
}

export function Card({ interactive = false, as: Tag = "div", className = "", ...rest }) {
  return <Tag className={`pf-card ${interactive ? "pf-card--interactive" : ""} ${className}`} {...rest} />;
}

export function Field({ label, htmlFor, children, className = "" }) {
  return (
    <label htmlFor={htmlFor} className={`block ${className}`}>
      <span className="mb-1.5 block text-sm font-semibold" style={{ color: "var(--pf-ink-2)" }}>
        {label}
      </span>
      {children}
    </label>
  );
}

// Brand mark: a simple red "path" glyph + wordmark, drawn inline (no asset dependency).
export function Logo({ compact = false }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width="34" height="34" viewBox="0 0 34 34" fill="none" aria-hidden="true">
        <circle cx="17" cy="17" r="16" fill="var(--pf-red-50)" />
        <path
          d="M8 23c3-1 4.5-4 7-6s4-2 6-6"
          stroke="var(--pf-red)"
          strokeWidth="2.4"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="8" cy="23" r="2.4" fill="var(--pf-red)" />
        <circle cx="21" cy="11" r="3.1" fill="var(--pf-red)" />
      </svg>
      {!compact && (
        <span className="leading-tight">
          <span className="block font-bold" style={{ color: "var(--pf-ink)" }}>
            SOT Pathfinders
          </span>
          <span className="hidden text-xs sm:block" style={{ color: "var(--pf-muted)" }}>
            Student Council · upGrad School of Technology
          </span>
        </span>
      )}
    </span>
  );
}
