// The backend stores everything in UTC. Postgres returns timestamps with an
// offset ("...+00:00"), but some databases (e.g. SQLite) drop it and the API
// sends "2026-12-05T05:30:00". `new Date()` would then read that as LOCAL
// time and shift every booking by the viewer's UTC offset.
// So: if there's no "Z" / "+hh:mm" / "-hh:mm" suffix, treat it as UTC.
export function parseApiDate(value) {
  if (!value) return null;
  const hasZone = /(Z|[+-]\d{2}:?\d{2})$/i.test(value);
  return new Date(hasZone ? value : `${value}Z`);
}

// "Dec 5, 2026, 10:30 AM" (in the viewer's language and timezone)
export const formatDateTime = (value) =>
  parseApiDate(value)?.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) ?? "";

// "Dec 5, 2026"
export const formatDate = (value) =>
  parseApiDate(value)?.toLocaleDateString(undefined, { dateStyle: "medium" }) ?? "";

// "10:30 AM"
export const formatTime = (value) =>
  parseApiDate(value)?.toLocaleTimeString(undefined, { timeStyle: "short" }) ?? "";

// "Good morning", "Good afternoon" or "Good evening", from the visitor's clock
export function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}
