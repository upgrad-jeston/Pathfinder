// SOT Pathfinders - Browse seniors: search + filters (dropdowns on wide screens, one sheet on
// phones) and a grid of portrait cards showing each senior's next open slot. Filtering lives in
// state.jsx.
import { useEffect, useRef, useState } from "react";
import { Search, RotateCcw, SlidersHorizontal, X } from "lucide-react";
import { usePathfinders } from "./state.jsx";
import { isOnline } from "./data.js";
import { formatDay, formatTime, freeSlots } from "./slots.js";
import { Button, Online, Stars } from "./ui.jsx";
import { Portrait } from "./Portrait.jsx";
import Dropdown from "./Dropdown.jsx";
import FilterSheet, { FILTER_GROUPS } from "./FilterSheet.jsx";
import { Reveal } from "./motion/reveal.jsx";

const FIRST_LOAD_MS = 450;
const FILTER_BUSY_MS = 300;
const ANY = { campus: "All campuses", homeState: "Any home state", language: "Any language", interest: "Any interest" };

// Highest-rated seniors come first, with sessions held as the tie-break.
const rankScore = (s) => s.rating * 100 + s.sessions;

// The whole card opens booking, so the button here is a visual label, not a nested button.
function BookAction({ senior }) {
  const { sessions } = usePathfinders();
  const next = freeSlots(senior.id, sessions)[0];
  return (
    <span className="pf-senior-book">
      <span>{next ? <>Next free <strong>{formatDay(next.at)}, {formatTime(next.at)}</strong></> : "Fully booked for now"}</span>
      <span className={`pf-btn pf-btn--${next ? "primary" : "outline"}`}>{next ? "Book a call" : "See profile"}</span>
    </span>
  );
}

function SeniorCard({ senior, onOpen }) {
  return (
    <button data-reveal type="button" className="pf-senior" onClick={() => onOpen(senior.id)}>
      <span className="pf-senior-pic">
        <Portrait id={senior.id} photo />
        {isOnline(senior) && <Online />}
      </span>
      <span className="pf-senior-body">
        <span className="pf-senior-name"><strong>{senior.firstName}</strong><Stars rating={senior.rating} /></span>
        <span className="pf-senior-from">From {senior.homeState}</span>
        <BookAction senior={senior} />
      </span>
    </button>
  );
}

export default function Discover() {
  const { filters, setFilter, resetFilters, filteredSeniors, openSenior } = usePathfinders();

  const [firstLoad, setFirstLoad] = useState(true);
  const [busy, setBusy] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const hasMounted = useRef(false);
  const filterRow = useRef(null);

  // Initial load: show skeletons briefly so the grid arrives with a loading state.
  useEffect(() => {
    const timer = setTimeout(() => setFirstLoad(false), FIRST_LOAD_MS);
    return () => clearTimeout(timer);
  }, []);

  // On any filter change (after mount), show a short "updating" spinner by the count.
  const filtersKey = JSON.stringify(filters);
  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      return;
    }
    setBusy(true);
    // On tablets the row scrolls sideways and active filters move to its start: bring them into view.
    filterRow.current?.scrollTo({ left: 0, behavior: "smooth" });
    const timer = setTimeout(() => setBusy(false), FILTER_BUSY_MS);
    return () => clearTimeout(timer);
  }, [filtersKey]);

  const hasFilters = Object.values(filters).some(Boolean);
  const ranked = [...filteredSeniors].sort((a, b) => rankScore(b) - rankScore(a));
  const count = filteredSeniors.length;
  // Chosen filters, shown as removable chips on phones where the dropdowns are hidden.
  const chosen = FILTER_GROUPS.filter((g) => filters[g.key]).map((g) => ({ key: g.key, label: g.options.find((o) => o.value === filters[g.key]).label }));

  return (
    <>
      <header className="pf-wrap pf-pagehead">
        <h1>Who would you like to talk to?</h1>
        <p>Every senior here lived it last year. Choose someone from your state, who speaks your language, or who loves what you love.</p>
      </header>

      <div className="pf-filters">
        <div className="pf-wrap">
          <label className="pf-search">
            <Search size={19} aria-hidden="true" />
            <input type="search" enterKeyHint="search" placeholder="Search seniors" value={filters.search} onChange={(e) => setFilter("search", e.target.value)} aria-label="Search seniors" />
            {filters.search && <button type="button" aria-label="Clear search" onClick={() => setFilter("search", "")}><X size={18} /></button>}
          </label>
          <button type="button" className="pf-filter-open" aria-haspopup="dialog" onClick={() => setSheetOpen(true)}>
            <SlidersHorizontal size={18} aria-hidden="true" /> Filters
            {chosen.length > 0 && <span>{chosen.length}<span className="sr-only"> chosen</span></span>}
          </button>
          <div ref={filterRow} className="pf-filter-row hide-scrollbar">
            {FILTER_GROUPS.map(({ key, label, options }) => (
              <Dropdown key={key} label={label} any={ANY[key]} value={filters[key]} onChange={(v) => setFilter(key, v)} options={options} />
            ))}
            {hasFilters && <Button variant="ghost" size="sm" onClick={resetFilters}><RotateCcw size={16} /> Reset</Button>}
          </div>
        </div>
      </div>

      <div className="pf-wrap">
        <p className="pf-count" role="status">
          {firstLoad ? "Loading seniors" : `${count} ${count === 1 ? "senior" : "seniors"} ${hasFilters ? (count === 1 ? "matches" : "match") : "ready to talk"}`}
        </p>
        {chosen.length > 0 && (
          <div className="pf-chosen" role="group" aria-label="Chosen filters">
            {chosen.map((c) => <button key={c.key} type="button" aria-label={`Remove ${c.label}`} onClick={() => setFilter(c.key, "")}>{c.label} <X size={15} /></button>)}
          </div>
        )}
        {firstLoad ? (
          <div className="pf-grid" aria-hidden="true">
            {Array.from({ length: 8 }, (_, i) => <span key={i} className="pf-skeleton" />)}
          </div>
        ) : count === 0 ? (
          <div className="pf-empty">
            <h2>No one matches all of that yet</h2>
            <p>Try removing a filter. Every senior here can help a new family settle in.</p>
            <Button onClick={resetFilters}><RotateCcw size={17} /> Clear filters</Button>
          </div>
        ) : (
          <Reveal className={`pf-grid ${busy ? "is-busy" : ""}`}>
            {ranked.map((senior) => <SeniorCard key={senior.id} senior={senior} onOpen={openSenior} />)}
          </Reveal>
        )}
      </div>
      {sheetOpen && <FilterSheet onClose={() => setSheetOpen(false)} />}
    </>
  );
}
