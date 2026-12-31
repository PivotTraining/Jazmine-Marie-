export const HOME_ZONE = "America/New_York";

const inZone = (iso: string, options: Intl.DateTimeFormatOptions, timeZone = HOME_ZONE) =>
  new Intl.DateTimeFormat("en-US", { timeZone, ...options }).format(new Date(iso));

/** Today's date in Eastern time, as YYYY-MM-DD. */
export function todayEastern(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: HOME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

export function addDays(day: string, count: number): string {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + count)).toISOString().slice(0, 10);
}

/** First of the month that is `count` months after the month of `day`. */
export function addMonths(day: string, count: number): string {
  const [y, m] = day.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + count, 1)).toISOString().slice(0, 10);
}

/** "Monday, January 4" for a calendar day like 2027-01-04. */
export function dayLabel(day: string, options: Intl.DateTimeFormatOptions = { weekday: "long", month: "long", day: "numeric" }): string {
  const [y, m, d] = day.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...options }).format(new Date(Date.UTC(y, m - 1, d)));
}

export const monthLabel = (day: string) => dayLabel(day, { month: "long", year: "numeric" });

/** An Eastern date and clock time ("2027-01-09", "09:00") as a moment in time, daylight saving included. */
export function easternToIso(day: string, time: string): string {
  const [y, m, d] = day.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  const wanted = Date.UTC(y, m - 1, d, hh, mm);
  const offsetAt = (moment: number) => {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: HOME_ZONE, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
    }).formatToParts(new Date(moment));
    const get = (type: string) => Number(parts.find((part) => part.type === type)?.value);
    return Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute")) - moment;
  };
  // Twice, because the first guess can land on the wrong side of a clock change.
  const first = wanted - offsetAt(wanted);
  return new Date(wanted - offsetAt(first)).toISOString();
}

/** What a date box and a time box need to show an event that is already saved. */
export function toEasternInputs(iso: string): { day: string; time: string } {
  const time = new Intl.DateTimeFormat("en-GB", { timeZone: HOME_ZONE, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(iso));
  return { day: todayEastern(new Date(iso)), time };
}

export function eventParts(iso: string) {
  return { weekday: inZone(iso, { weekday: "short" }), month: inZone(iso, { month: "short" }), day: inZone(iso, { day: "numeric" }) };
}

/** "Saturday, January 9, 9:00 to 10:30 AM ET" */
export function eventWhen(startIso: string, endIso: string): string {
  const day = inZone(startIso, { weekday: "long", month: "long", day: "numeric" });
  return `${day}, ${timeRange(startIso, endIso)} ET`;
}

export function timeRange(startIso: string, endIso: string, timeZone = HOME_ZONE): string {
  const start = inZone(startIso, { hour: "numeric", minute: "2-digit" }, timeZone);
  const end = inZone(endIso, { hour: "numeric", minute: "2-digit" }, timeZone);
  const sameHalf = start.slice(-2) === end.slice(-2);
  return `${sameHalf ? start.slice(0, -3) : start} to ${end}`;
}

export function shortDate(iso: string): string {
  return inZone(iso, { month: "short", day: "numeric", year: "numeric" });
}

/** "Just now", "12 min ago", "3 hr ago", "Yesterday", "Dec 4". */
export function ago(iso: string, now = Date.now()): string {
  const minutes = Math.floor((now - new Date(iso).getTime()) / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return inZone(iso, { month: "short", day: "numeric" });
}
