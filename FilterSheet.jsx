// SOT Pathfinders - phone filters: every choice visible as a chip in one bottom sheet.
// Choices apply straight away; ones that would leave nobody to show are switched off.
import { X } from "lucide-react";
import { usePathfinders, matchesFilters } from "./state.jsx";
import { campuses, homeStates, interests, languages } from "./data.js";
import { Button } from "./ui.jsx";
import { useDialog } from "./motion/use-dialog.js";

const asOptions = (list) => list.map((o) => (typeof o === "string" ? { value: o, label: o } : o));

export const FILTER_GROUPS = [
  { key: "campus", label: "Campus", options: asOptions(campuses) },
  { key: "homeState", label: "Home state", options: asOptions(homeStates) },
  { key: "language", label: "Language", options: asOptions(languages) },
  { key: "interest", label: "Interest", options: asOptions(interests) },
];

export default function FilterSheet({ onClose }) {
  const { seniors, filters, setFilter, resetFilters, filteredSeniors } = usePathfinders();
  const ref = useDialog(onClose);
  const count = filteredSeniors.length;
  const any = Object.values(filters).some(Boolean);

  return (
    <div className="pf-overlay">
      <div className="pf-scrim" onClick={onClose} />
      <div ref={ref} tabIndex={-1} className="pf-sheet" role="dialog" aria-modal="true" aria-label="Filter seniors" data-lenis-prevent>
        <div className="pf-sheet-top">
          <h2>Filters</h2>
          <button className="pf-close" onClick={onClose} aria-label="Close"><X size={20} /></button>
        </div>
        <div className="pf-sheet-scroll">
          {FILTER_GROUPS.map(({ key, label, options }) => (
            <div key={key} role="group" aria-label={label}>
              <h3>{label}</h3>
              <div className="pf-chips">
                {options.map((o) => {
                  const on = filters[key] === o.value;
                  const possible = seniors.some((s) => matchesFilters(s, { ...filters, [key]: o.value }));
                  return <button key={o.value} type="button" aria-pressed={on} disabled={!on && !possible} onClick={() => setFilter(key, on ? "" : o.value)}>{o.label}</button>;
                })}
              </div>
            </div>
          ))}
        </div>
        <div className="pf-sheet-foot">
          <Button variant="outline" disabled={!any} onClick={resetFilters}>Clear all</Button>
          <Button onClick={onClose}>{count ? `Show ${count} ${count === 1 ? "senior" : "seniors"}` : "No matches"}</Button>
        </div>
      </div>
    </div>
  );
}
