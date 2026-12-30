// SOT Pathfinders - Discover: an atmospheric header, a spotlighted top match, and a
// scannable grid of senior "characters" with live availability. Only PRD-approved,
// family-visible fields are shown. Filtering lives in state.jsx.
import { useEffect, useRef, useState } from "react";
import {
  Search, SlidersHorizontal, Loader2, RotateCcw, Users,
  GraduationCap, MapPin, Sparkles, ArrowRight, Star,
} from "lucide-react";
import { usePathfinders } from "./state.jsx";
import { campuses, homeStates, languages, interests, campusLabel } from "./data.js";
import { Avatar, Button, Chip, Stars, PageHeader, Meter } from "./ui.jsx";
import { Reveal } from "./motion/reveal.jsx";
import BookingModal from "./BookingModal.jsx";

const FIRST_LOAD_MS = 650;
const FILTER_BUSY_MS = 300;
const MAX_SLOTS = 25;

// Deterministic "online" + ranking so the grid reads with real hierarchy (no backend).
// The featured mentor is the highest-rated senior, with review volume (sessions) as the tie-break.
const isOnline = (s) => s.openSlots >= 20;
const rankScore = (s) => s.rating * 100 + s.sessions;

function OnlineBadge() {
  return <span className="pf-online-badge"><span className="dot" /> Online now</span>;
}

function Availability({ senior }) {
  return (
    <div>
      <div className="flex items-center justify-between text-xs" style={{ color: "var(--pf-muted)" }}>
        <span>{senior.openSlots} slots open this week</span>
        <span>{senior.sessions} sessions</span>
      </div>
      <Meter value={senior.openSlots} max={MAX_SLOTS} className="mt-2" />
    </div>
  );
}

function Spotlight({ senior, onOpen }) {
  const online = isOnline(senior);
  return (
    <div data-reveal className="pf-card pf-spotlight">
      <div className="flex items-start gap-4">
        <Avatar name={senior.firstName} hue={senior.avatarHue} size={76} ring online={online} />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="pf-chip pf-chip--red">
              <Star size={12} fill="var(--pf-red)" stroke="var(--pf-red)" /> Featured mentor
            </span>
            {online && <OnlineBadge />}
          </div>
          <h2 className="pf-display mt-2 text-2xl" style={{ color: "var(--pf-ink)" }}>{senior.firstName}</h2>
          <p className="mt-1 text-sm" style={{ color: "var(--pf-muted)" }}>
            {campusLabel(senior.campus)} · {senior.year} · from {senior.homeState}
          </p>
          <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold" style={{ color: "var(--pf-red-700)" }}>
            <Star size={12} fill="var(--pf-red)" stroke="var(--pf-red)" /> Highest-rated this week — {senior.rating.toFixed(1)} from {senior.sessions} reviews
          </p>
          <p className="mt-2 text-sm" style={{ color: "var(--pf-ink-2)" }}>{senior.bio}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {senior.languages.map((l) => <Chip key={l}>{l}</Chip>)}
            <Chip tone="red">{senior.interest}</Chip>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4 sm:border-l sm:pl-6" style={{ borderColor: "var(--pf-line)" }}>
        <div className="flex items-center justify-between">
          <Stars rating={senior.rating} />
          <span className="text-xs" style={{ color: "var(--pf-muted)" }}>Replies in minutes</span>
        </div>
        <Availability senior={senior} />
        <ul className="space-y-1.5">
          {senior.achievements.slice(0, 2).map((a) => (
            <li key={a} className="flex gap-2 text-sm" style={{ color: "var(--pf-ink-2)" }}>
              <Sparkles size={15} style={{ color: "var(--pf-red)", marginTop: 2, flexShrink: 0 }} />
              <span className="line-clamp-1">{a}</span>
            </li>
          ))}
        </ul>
        <Button variant="primary" onClick={() => onOpen(senior.id)}>
          View &amp; book <ArrowRight size={16} />
        </Button>
      </div>
    </div>
  );
}

function SeniorCard({ senior, onOpen }) {
  const online = isOnline(senior);
  return (
    <button
      data-reveal
      type="button"
      onClick={() => onOpen(senior.id)}
      className="pf-card pf-card--interactive pf-senior flex flex-col p-6 text-left"
    >
      <div className="flex items-start gap-3">
        <Avatar name={senior.firstName} hue={senior.avatarHue} size={52} ring online={online} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="truncate text-[1.05rem] font-bold" style={{ color: "var(--pf-ink)" }}>{senior.firstName}</h3>
            <Stars rating={senior.rating} />
          </div>
          <p className="mt-1 flex items-center gap-1.5 truncate text-xs" style={{ color: "var(--pf-muted)" }}>
            <GraduationCap size={13} /> {campusLabel(senior.campus)} · {senior.year}
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs" style={{ color: "var(--pf-muted)" }}>
            <MapPin size={13} /> from {senior.homeState} · {senior.languages.join(", ")}
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <Chip tone="red">{senior.interest}</Chip>
        {online && <span className="ml-auto"><OnlineBadge /></span>}
      </div>

      <p className="mt-4 flex min-h-[2.75rem] items-start gap-2 text-sm" style={{ color: "var(--pf-ink-2)" }}>
        <Sparkles size={15} style={{ color: "var(--pf-red)", marginTop: 2, flexShrink: 0 }} />
        <span className="line-clamp-2">{senior.achievements[0]}</span>
      </p>

      <div className="mt-auto pt-5">
        <div className="border-t pt-4" style={{ borderColor: "var(--pf-line)" }}>
          <Availability senior={senior} />
        </div>
        <div className="mt-5 flex items-center justify-between text-sm font-semibold">
          <span style={{ color: "var(--pf-ink)" }}>Evenings, outside class</span>
          <span className="pf-senior-cta inline-flex items-center gap-1" style={{ color: "var(--pf-red-700)" }}>
            View &amp; book <ArrowRight size={15} />
          </span>
        </div>
      </div>
    </button>
  );
}

function SkeletonCard() {
  return (
    <div className="pf-card p-5" aria-hidden="true">
      <div className="flex items-start gap-3">
        <span className="pf-skeleton h-12 w-12 rounded-full" />
        <div className="flex-1 space-y-2">
          <span className="pf-skeleton block h-4 w-24 rounded" />
          <span className="pf-skeleton block h-3 w-40 rounded" />
        </div>
      </div>
      <div className="mt-4 flex gap-1.5">
        <span className="pf-skeleton h-5 w-16 rounded-full" />
        <span className="pf-skeleton h-5 w-20 rounded-full" />
      </div>
      <div className="mt-4 space-y-2">
        <span className="pf-skeleton block h-3 w-full rounded" />
        <span className="pf-skeleton block h-3 w-4/5 rounded" />
      </div>
      <span className="pf-skeleton mt-5 block h-3 w-1/2 rounded" />
    </div>
  );
}

function FilterBar({ filters, setFilter, resetFilters, hasFilters }) {
  const selectStyle = { width: "auto", minWidth: 142 };
  return (
    <div className="pf-toolbar" style={{ top: 64 }}>
      <div className="mx-auto max-w-6xl px-5 py-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[200px] flex-1">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--pf-muted)" }} />
            <input
              className="pf-input"
              style={{ paddingLeft: "2.4rem" }}
              placeholder="Search name or achievement"
              value={filters.search}
              onChange={(e) => setFilter("search", e.target.value)}
              aria-label="Search seniors"
            />
          </div>
          <select className="pf-select" style={selectStyle} value={filters.campus} onChange={(e) => setFilter("campus", e.target.value)} aria-label="Campus">
            <option value="">All campuses</option>
            {campuses.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
          <select className="pf-select" style={selectStyle} value={filters.homeState} onChange={(e) => setFilter("homeState", e.target.value)} aria-label="Home state">
            <option value="">Any home state</option>
            {homeStates.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <select className="pf-select" style={selectStyle} value={filters.language} onChange={(e) => setFilter("language", e.target.value)} aria-label="Language">
            <option value="">Any language</option>
            {languages.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
          <select className="pf-select" style={selectStyle} value={filters.interest} onChange={(e) => setFilter("interest", e.target.value)} aria-label="Interest">
            <option value="">Any interest</option>
            {interests.map((i) => <option key={i} value={i}>{i}</option>)}
          </select>
          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={resetFilters}>
              <RotateCcw size={15} /> Reset
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function EmptyState({ resetFilters }) {
  return (
    <div className="pf-card flex flex-col items-center gap-3 px-6 py-16 text-center">
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-full" style={{ background: "var(--pf-red-50)", color: "var(--pf-red)" }}>
        <SlidersHorizontal size={22} />
      </span>
      <h3 className="font-bold" style={{ color: "var(--pf-ink)" }}>No seniors match those filters</h3>
      <p className="max-w-sm text-sm" style={{ color: "var(--pf-muted)" }}>
        Try widening your search — a different language, home state or interest. Every senior can help a new family settle in.
      </p>
      <Button variant="outline" onClick={resetFilters}>
        <RotateCcw size={15} /> Clear filters
      </Button>
    </div>
  );
}

export default function Discover() {
  const { filters, setFilter, resetFilters, filteredSeniors, activeSenior, openSenior } = usePathfinders();

  const [firstLoad, setFirstLoad] = useState(true);
  const [busy, setBusy] = useState(false);
  const hasMounted = useRef(false);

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
    const timer = setTimeout(() => setBusy(false), FILTER_BUSY_MS);
    return () => clearTimeout(timer);
  }, [filtersKey]);

  const hasFilters = Object.values(filters).some(Boolean);
  const ranked = [...filteredSeniors].sort((a, b) => rankScore(b) - rankScore(a));
  const spotlight = ranked[0];
  const rest = ranked.slice(1);
  const count = filteredSeniors.length;

  return (
    <div>
      <PageHeader
        eyebrow="Find your senior"
        title={<>Talk to a senior who was <span className="pf-serif" style={{ color: "var(--pf-red)" }}>in your shoes</span></>}
      >
        <p className="max-w-xl text-sm sm:text-base" style={{ color: "var(--pf-ink-2)" }}>
          Filter by campus, home state, language and interest. Every senior below lived it last year — and
          no contact details are ever shared.
        </p>
      </PageHeader>

      <FilterBar filters={filters} setFilter={setFilter} resetFilters={resetFilters} hasFilters={hasFilters} />

      <div className="mx-auto max-w-6xl px-5 py-7">
        <p className="mb-5 flex items-center gap-2 text-sm" style={{ color: "var(--pf-muted)" }}>
          {firstLoad ? (
            "Loading seniors…"
          ) : (
            <>
              <span>
                <strong style={{ color: "var(--pf-ink)" }}>{count}</strong> {count === 1 ? "senior" : "seniors"}
                {hasFilters ? (count === 1 ? " matches your filters" : " match your filters") : " ready to talk"}
              </span>
              {busy && <Loader2 size={15} className="pf-spin" style={{ color: "var(--pf-red)" }} />}
            </>
          )}
        </p>

        {firstLoad ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : count === 0 ? (
          <EmptyState resetFilters={resetFilters} />
        ) : (
          <Reveal className="space-y-5" style={{ opacity: busy ? 0.55 : 1, transition: "opacity 0.2s" }}>
            {spotlight && <Spotlight senior={spotlight} onOpen={openSenior} />}
            {rest.length > 0 && (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {rest.map((senior) => <SeniorCard key={senior.id} senior={senior} onOpen={openSenior} />)}
              </div>
            )}
          </Reveal>
        )}

        {!firstLoad && count > 0 && (
          <p className="mt-14 flex items-center justify-center gap-2 px-4 text-center text-sm" style={{ color: "var(--pf-muted)" }}>
            <Users size={15} className="shrink-0" /> Can't decide? The "Talk to a Senior" button connects you with whoever is online now.
          </p>
        )}
      </div>

      {activeSenior && <BookingModal />}
    </div>
  );
}
