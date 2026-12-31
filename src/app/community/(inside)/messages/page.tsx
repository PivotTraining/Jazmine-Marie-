import Link from "next/link";
import { Avatar } from "@/components/community/avatar";
import { Empty, Page, PageBar } from "@/components/community/page";
import { Ago } from "@/components/community/time";
import { call } from "@/lib/community/db";
import { requireCommunity } from "@/lib/community/session";
import type { InboxRow } from "@/lib/community/types";

export const metadata = { title: "Messages" };

export default async function MessagesPage() {
  await requireCommunity("/community/messages");
  const rows = await call<InboxRow[]>("community_inbox");
  return (
    <>
      <PageBar title="Messages" note="Other members and hosts can't see these. If one is reported, a host sees that message." />
      <Page>
        {rows.length === 0 ? <Empty>Tap anyone&apos;s name to send her a message</Empty> : (
          <ul className="card divide-y divide-berry-100 overflow-hidden">
            {rows.map((row) => (
              <li key={row.id}>
                <Link href={`/community/messages/${row.id}`} className={`flex items-center gap-3 p-4 hover:bg-berry-50 sm:p-5 ${row.unread ? "bg-pink-50" : ""}`}>
                  {row.person && <Avatar person={row.person} />}
                  <span className="min-w-0 flex-1"><b>{row.person?.name ?? "Someone who left"}</b><span className={`line-clamp-1 ${row.unread ? "font-semibold" : "text-berry-700"}`}>{row.last ?? "No messages yet"}</span></span>
                  <span className="shrink-0 text-sm text-berry-600"><Ago iso={row.lastAt} /></span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Page>
    </>
  );
}
