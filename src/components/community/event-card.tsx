"use client";

import { useOptimistic, useTransition, useState } from "react";
import { CalendarPlus, Check, Play, Video } from "lucide-react";
import { setGoing } from "@/app/community/actions";
import { googleCalendarUrl } from "@/lib/community/calendar-links";
import { eventParts, eventWhen } from "@/lib/community/dates";
import type { CommunityEvent } from "@/lib/community/types";
import { RichText } from "./rich-text";
import { YourTime } from "./time";

/** A Zoom call: when it is, the join link, the calendar buttons and "I'm coming". */
export function EventCard({ event, plain = false, showTitle = true }: { event: CommunityEvent; plain?: boolean; showTitle?: boolean }) {
  const [going, setGoingNow] = useOptimistic(event.going);
  const [, start] = useTransition();
  const [error, setError] = useState("");
  const date = eventParts(event.startsAt);
  // Only used to pick wording, so a slightly old answer is fine.
  const over = new Date(event.endsAt).getTime() < Date.now();

  const toggle = () => start(async () => {
    setError("");
    setGoingNow(!going);
    const result = await setGoing(event.id, !going);
    if (!result.ok) setError(result.message ?? "Something went wrong.");
  });

  return (
    <div className={plain ? "" : "card p-5 sm:p-6"}>
      <div className="flex gap-4 sm:gap-5">
        <div className="flex h-[4.5rem] w-14 shrink-0 flex-col items-center justify-center rounded-lg border border-berry-200 bg-white leading-none" aria-hidden>
          <span className="text-[0.8rem] font-semibold text-pink-600">{date.month}</span>
          <span className="my-1 text-[1.65rem] font-bold tracking-tight">{date.day}</span>
          <span className="text-xs text-berry-500">{date.weekday}</span>
        </div>
        <div className="min-w-0 flex-1">
          {showTitle && <h3 className={`text-lg leading-snug ${event.cancelled ? "line-through" : ""}`}>{event.title}</h3>}
          {event.cancelled && <p className="font-semibold text-pink-700">This call is cancelled.</p>}
          <p className="text-[0.95rem] text-berry-600" suppressHydrationWarning>{eventWhen(event.startsAt, event.endsAt)}<YourTime startsAt={event.startsAt} endsAt={event.endsAt} /></p>
          {event.goingCount !== null && !over && <p className="mt-1 text-sm text-berry-600">{event.goingCount} coming (only admins see this)</p>}
        </div>
      </div>
      {event.description && showTitle && <RichText text={event.description} className="mt-4 text-berry-800" />}
      {!event.cancelled && !over && (
        <div className="mt-5 flex flex-wrap gap-2">
          {event.zoomUrl ? (
            <a href={event.zoomUrl} target="_blank" rel="noopener noreferrer" className="btn btn-pink"><Video className="h-5 w-5" />Join on Zoom</a>
          ) : (
            <span className="flex min-h-11 items-center text-sm font-medium text-berry-600">The Zoom link isn&apos;t up yet.</span>
          )}
          <a href={googleCalendarUrl(event)} target="_blank" rel="noopener noreferrer" className="btn btn-line"><CalendarPlus className="h-5 w-5" />Google Calendar</a>
          <a href={`/community/events/${event.id}/calendar`} className="btn btn-line"><CalendarPlus className="h-5 w-5" />Apple or Outlook</a>
          <button type="button" onClick={toggle} aria-pressed={going} className={`btn ${going ? "btn-dark" : "btn-line"}`}>{going && <Check className="h-5 w-5" />}I&apos;m coming</button>
        </div>
      )}
      {over && event.recordingUrl && (
        <a href={event.recordingUrl} target="_blank" rel="noopener noreferrer" className="btn btn-pink mt-5"><Play className="h-5 w-5" />Watch the replay</a>
      )}
      {error && <p role="alert" className="mt-3 text-sm font-medium text-pink-700">{error}</p>}
    </div>
  );
}
