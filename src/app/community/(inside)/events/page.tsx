import Link from "next/link";
import { EventCard } from "@/components/community/event-card";
import { Empty, Page, PageTitle } from "@/components/community/page";
import { call } from "@/lib/community/db";
import { requireCommunity } from "@/lib/community/session";
import type { CommunityEvent } from "@/lib/community/types";

export const metadata = { title: "Zoom calls" };

export default async function EventsPage() {
  const me = await requireCommunity("/community/events");
  const { upcoming, past } = await call<{ upcoming: CommunityEvent[]; past: CommunityEvent[] }>("community_event_list");
  return (
    <Page>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle note="Every call, with a button to put it on your calendar.">Zoom calls</PageTitle>
        {me.isAdmin && <Link href="/community/admin/calls" className="btn btn-pink">Add a call</Link>}
      </div>
      {upcoming.length ? upcoming.map((event) => <EventCard key={event.id} event={event} />) : <Empty>Nothing on the calendar yet. New calls show up in Announcements too.</Empty>}
      {past.length > 0 && <><h2 className="pt-6 text-2xl font-bold">Calls we already had</h2>{past.map((event) => <EventCard key={event.id} event={event} />)}</>}
    </Page>
  );
}
