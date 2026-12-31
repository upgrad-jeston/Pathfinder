// SOT Pathfinders - single-choice dropdown (listbox pattern). The menu is fixed-positioned so
// scrolling filter rows never clip it. Arrows, Home/End, type-to-find, Enter and Escape work.
import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

const GAP = 6;
const EDGE = 12;

export default function Dropdown({ label, any, value, onChange, options }) {
  const items = [{ value: "", label: any }, ...options];
  const selected = Math.max(0, items.findIndex((o) => o.value === value));
  const [pos, setPos] = useState(null); // null = closed
  const [active, setActive] = useState(selected);
  const id = useId();
  const button = useRef(null);
  const menu = useRef(null);
  const typed = useRef({ text: "", at: 0 });
  const open = pos !== null;

  const show = () => {
    const r = button.current.getBoundingClientRect();
    const width = Math.max(r.width, 220);
    setPos({
      top: r.bottom + GAP,
      left: Math.max(EDGE, Math.min(r.left, window.innerWidth - width - EDGE)),
      width,
      maxHeight: Math.max(180, Math.min(340, window.innerHeight - r.bottom - GAP - EDGE)),
    });
    setActive(selected);
    button.current.focus({ preventScroll: true }); // Safari does not focus buttons on click
  };
  const hide = () => setPos(null);
  const choose = (i) => {
    onChange(items[i].value);
    hide();
  };

  useEffect(() => {
    if (!open) return undefined;
    const outside = (e) => !menu.current?.contains(e.target) && !button.current?.contains(e.target) && hide();
    const onScroll = (e) => !menu.current?.contains(e.target) && hide();
    document.addEventListener("pointerdown", outside);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", hide);
    return () => {
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", hide);
    };
  }, [open]);

  // Keep the highlighted option visible by scrolling the menu only, never the page.
  useEffect(() => {
    const el = open && menu.current?.children[active];
    if (!el) return;
    const box = menu.current;
    if (el.offsetTop < box.scrollTop) box.scrollTop = el.offsetTop - 6;
    else if (el.offsetTop + el.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = el.offsetTop + el.offsetHeight - box.clientHeight + 6;
  }, [open, active]);

  const onKeyDown = (e) => {
    const moves = { ArrowDown: Math.min(active + 1, items.length - 1), ArrowUp: Math.max(active - 1, 0), Home: 0, End: items.length - 1 };
    if (!open) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); show(); }
      return;
    }
    if (e.key in moves) { e.preventDefault(); setActive(moves[e.key]); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(active); }
    else if (e.key === "Escape") { e.preventDefault(); hide(); }
    else if (e.key === "Tab") hide();
    else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey) {
      const now = Date.now();
      typed.current = { text: (now - typed.current.at < 600 ? typed.current.text : "") + e.key.toLowerCase(), at: now };
      const hit = items.findIndex((o) => o.label.toLowerCase().startsWith(typed.current.text));
      if (hit >= 0) setActive(hit);
    }
  };

  return (
    <div className="pf-dropdown">
      <button
        ref={button}
        type="button"
        role="combobox"
        className={value ? "is-on" : ""}
        aria-label={`${label}: ${items[selected].label}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${id}-menu` : undefined}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        onClick={() => (open ? hide() : show())}
        onKeyDown={onKeyDown}
      >
        {items[selected].label}
        <ChevronDown size={16} aria-hidden="true" />
      </button>
      {open && (
        <ul ref={menu} id={`${id}-menu`} role="listbox" aria-label={label} style={pos} data-lenis-prevent>
          {items.map((o, i) => (
            <li
              key={o.value}
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === selected}
              className={i === active ? "is-active" : ""}
              onPointerMove={() => i !== active && setActive(i)}
              onClick={() => choose(i)}
            >
              {o.label}
              {i === selected && <Check size={17} aria-hidden="true" />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
