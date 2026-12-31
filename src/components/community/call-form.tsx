import { saveEvent } from "@/app/community/actions";
import { toEasternInputs } from "@/lib/community/dates";
import type { CommunityEvent } from "@/lib/community/types";
import { ActionForm, Area, Check, Field } from "./forms";

export function CallForm({ event, day }: { event?: CommunityEvent; day: string }) {
  const start = event ? toEasternInputs(event.startsAt) : { day, time: "09:00" };
  const minutes = event ? Math.round((new Date(event.endsAt).getTime() - new Date(event.startsAt).getTime()) / 60000) : 90;
  return (
    <ActionForm action={saveEvent} submit={event ? "Save changes" : "Add the call"} clearOnSave={!event}>
      {event && <input type="hidden" name="id" value={event.id} />}
      <div className="space-y-5">
        <Field label="Name of the call" name="title" defaultValue={event?.title} required maxLength={140} />
        <div className="grid gap-5 sm:grid-cols-3">
          <Field label="Day" name="day" type="date" defaultValue={start.day} required />
          <Field label="Start time (Eastern)" name="time" type="time" defaultValue={start.time} required />
          <Field label="Minutes long" name="minutes" type="number" min={15} max={600} step={5} defaultValue={minutes} required />
        </div>
        <Field label="Zoom link" name="zoom" type="url" defaultValue={event?.zoomUrl} placeholder="https://zoom.us/j/..." pattern="https://.+" hint="You can leave this empty and add it later. Only members can see it." />
        <Area label="What to know" name="description" defaultValue={event?.description} maxLength={4000} rows={3} />
        {event && <Field label="Recording link" name="recording" type="url" defaultValue={event.recordingUrl} placeholder="https://" pattern="https://.+" hint="Shows up as Watch the replay once the call is over." />}
        <Check label={event ? "Post it in Announcements again" : "Post it in Announcements"} name="announce" defaultChecked={!event} />
      </div>
    </ActionForm>
  );
}
