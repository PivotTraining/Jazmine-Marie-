import type { CommunityEvent } from "./types";

export const stamp = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

export function details(event: CommunityEvent): string {
  return [event.description, event.zoomUrl ? `Join on Zoom: ${event.zoomUrl}` : ""].filter(Boolean).join("\n\n");
}

/** Opens Google Calendar with the call already filled in. */
export function googleCalendarUrl(event: CommunityEvent): string {
  const query = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    dates: `${stamp(event.startsAt)}/${stamp(event.endsAt)}`,
    details: details(event),
    location: event.zoomUrl,
  });
  return `https://calendar.google.com/calendar/render?${query}`;
}
