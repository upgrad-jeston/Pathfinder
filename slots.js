// SOT Pathfinders - mock availability. Each senior opens evening slots for today and the
// next two days; which ones are open is derived from a stable hash so it never flickers.
const EVENING = [17, 17.5, 18, 18.5, 19, 19.5, 20];

function hashString(value) {
  let hash = 0;
  for (const char of value) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return hash;
}

/** Timestamp for `hour` (17.5 = 5:30 pm) on the day `offset` days from today. */
export function timeAt(offset, hour) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  d.setHours(Math.floor(hour), (hour % 1) * 60, 0, 0);
  return d.getTime();
}

function dayOffset(at) {
  const a = new Date(at).setHours(0, 0, 0, 0);
  const b = new Date().setHours(0, 0, 0, 0);
  return Math.round((a - b) / 86400000);
}

export const formatTime = (at) =>
  new Date(at).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).toLowerCase();

export const formatDate = (at) =>
  new Date(at).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });

export function formatDay(at) {
  const offset = dayOffset(at);
  if (offset === 0) return "Today";
  if (offset === 1) return "Tomorrow";
  return formatDate(at);
}

// Bookings stay open for four calendar weeks, Monday to Sunday, starting with this one.
export const WEEKS_OPEN = 4;
export const weekdayIndex = (new Date().getDay() + 6) % 7; // Monday = 0
export const DAYS = Array.from({ length: WEEKS_OPEN * 7 - weekdayIndex }, (_, offset) => ({
  key: ["today", "tomorrow"][offset] ?? `day${offset + 1}`,
  offset,
}));

/** Every evening slot for a day, with `free` false when in class, already past or booked. */
export function slotsForDay(seniorId, day, sessions = []) {
  const hash = hashString(`${seniorId}:${day.key}`);
  const dayOff = day.offset > 2 && hash % 4 === 0; // sample data: some days have no calls
  const open = EVENING.map((_, i) => ((hash >> i) & 1) === 1);
  const pattern = open.some(Boolean) ? open : EVENING.map((_, i) => i >= 1 && i < 4);
  return EVENING.map((hour, i) => {
    const at = timeAt(day.offset, hour);
    const booked = sessions.some((s) => s.seniorId === seniorId && s.at === at && s.status === "confirmed");
    return { at, booked, free: !dayOff && pattern[i] && !booked && at > Date.now() };
  });
}

export const freeSlots = (seniorId, sessions) =>
  DAYS.flatMap((day) => slotsForDay(seniorId, day, sessions)).filter((s) => s.free);
