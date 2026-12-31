import Link from "next/link";
import { Avatar } from "@/components/community/avatar";
import { ClearNotices } from "@/components/community/clear";
import { Empty, Page, PageBar } from "@/components/community/page";
import { Ago } from "@/components/community/time";
import { call } from "@/lib/community/db";
import { requireCommunity } from "@/lib/community/session";
import type { Notice } from "@/lib/community/types";

export const metadata = { title: "Notifications" };

const DID: Record<Notice["kind"], string> = { comment: "commented on your post", heart: "hearted your post", reply: "replied to you", announcement: "posted an announcement" };

export default async function NotificationsPage() {
  await requireCommunity("/community/notifications");
  const notices = await call<Notice[]>("community_notice_list");
  return (
    <>
      <PageBar title="Notifications" />
      <Page>
        <ClearNotices any={notices.some((notice) => notice.unread)} />
        {notices.length === 0 ? <Empty>Nothing new yet</Empty> : (
          <ul className="card divide-y divide-berry-100 overflow-hidden">
            {notices.map((notice) => (
              <li key={notice.id}>
                <Link href={notice.postId ? `/community/posts/${notice.postId}` : notice.room ? `/community/rooms/${notice.room}` : "/community"} className={`flex items-start gap-3 p-4 hover:bg-berry-50 sm:p-5 ${notice.unread ? "bg-pink-50" : ""}`}>
                  {notice.actor && <Avatar person={notice.actor} />}
                  <span className="min-w-0 flex-1"><b>{notice.actor?.name ?? "Someone"}</b> {DID[notice.kind]}<span className="line-clamp-1 text-berry-700">{notice.text}</span><span className="text-sm text-berry-600"><Ago iso={notice.createdAt} /></span></span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Page>
    </>
  );
}
