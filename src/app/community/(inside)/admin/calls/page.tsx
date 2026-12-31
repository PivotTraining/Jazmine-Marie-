import { CancelCallButton } from "@/components/community/admin-buttons";
import { CallForm } from "@/components/community/call-form";
import { call } from "@/lib/community/db";
import { addDays, eventWhen, todayEastern } from "@/lib/community/dates";
import { requireCommunityAdmin } from "@/lib/community/session";
import type { CommunityEvent } from "@/lib/community/types";

export default async function CallsPage() {
  await requireCommunityAdmin("/community/admin/calls");
  const { upcoming, past } = await call<{ upcoming: CommunityEvent[]; past: CommunityEvent[] }>("community_event_list");
  const today = todayEastern();
  const row = (event: CommunityEvent, over: boolean) => (
    <details key={event.id} className="card p-5 sm:p-7">
      <summary className="cursor-pointer text-lg font-semibold">{event.title}{event.cancelled && " (cancelled)"}
        <span className="block text-sm font-medium text-berry-600">{eventWhen(event.startsAt, event.endsAt)}{!over && `, ${event.goingCount ?? 0} coming`}{over && !event.recordingUrl && ", no recording yet"}</span></summary>
      <div className="mt-5"><CallForm event={event} day={today} /></div>
      {!over && <div className="mt-6 border-t border-berry-100 pt-5"><CancelCallButton id={event.id} cancelled={event.cancelled} /></div>}
    </details>
  );
  return (
    <>
      <section className="card p-5 sm:p-7"><h2 className="mb-5 text-2xl font-semibold">Add a Zoom call</h2><CallForm day={addDays(today, 7)} /></section>
      {upcoming.length > 0 && <h2 className="pt-4 text-2xl font-semibold">Coming up</h2>}
      {upcoming.map((event) => row(event, false))}
      {past.length > 0 && <h2 className="pt-4 text-2xl font-semibold">Already happened</h2>}
      {past.map((event) => row(event, true))}
    </>
  );
}
