import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChatRoom } from "@/components/community/chat-room";
import { Composer } from "@/components/community/composer";
import { EventCard } from "@/components/community/event-card";
import { FeedList } from "@/components/community/feed";
import { Page, PageBar } from "@/components/community/page";
import { BookPanel, ThemePanel } from "@/components/community/month-panels";
import { LibraryView } from "@/components/community/library-view";
import { TopicView } from "@/components/community/topic-view";
import { cachedCall, call } from "@/lib/community/db";
import { getEntry, requireCommunity } from "@/lib/community/session";
import type { Chat, Feed, Now, RoomKind, Shell } from "@/lib/community/types";

interface Props { params: Promise<{ slug: string }>; searchParams: Promise<{ before?: string; part?: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if ((await getEntry()).state !== "ok") return {};
  const shell = await cachedCall<Shell>("community_shell");
  return { title: shell.rooms.find((room) => room.slug === slug)?.name };
}

const PROMPTS: Record<RoomKind, string> = {
  posts: "What's on your mind?",
  chat: "",
  library: "",
  announcements: "Share some news",
  theme: "What's this month's theme bringing up for you?",
  book: "What stood out in the reading?",
  devotional: "What stayed with you from this part?",
};

export default async function RoomPage({ params, searchParams }: Props) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const me = await requireCommunity(`/community/rooms/${slug}`);
  const shell = await cachedCall<Shell>("community_shell");
  const room = shell.rooms.find((r) => r.slug === slug);
  if (!room) notFound();

  if (room.kind === "chat") {
    const first = await call<Chat>("community_chat", { p_slug: slug, p_version: null, p_before: null });
    return <ChatRoom key={slug} source={{ room: slug }} name={room.name} header={<PageBar title={room.name} emoji={room.emoji} note={room.description} />} first={first} isAdmin={me.isAdmin} />;
  }

  if (room.kind === "library") {
    return (
      <>
        <PageBar title={room.name} emoji={room.emoji} note={room.description}>{me.isAdmin && <Link href="/community/admin/library" className="btn btn-pink">Add something</Link>}</PageBar>
        <Page><LibraryView /></Page>
      </>
    );
  }

  const before = query.before && !Number.isNaN(Date.parse(query.before)) ? query.before : null;
  const [feed, now] = await Promise.all([
    call<Feed>("community_feed", { p_slug: slug, p_before: before }),
    cachedCall<Now>("community_now"),
  ]);
  const canPost = !room.adminsOnly || me.isAdmin;

  return (
    <>
    <PageBar title={room.name} emoji={room.emoji} note={room.description} />
    <Page>
      {!before && room.kind === "theme" && <ThemePanel theme={now.theme} />}
      {!before && room.kind === "book" && <BookPanel book={now.book} />}
      {!before && room.kind === "devotional" && <TopicView topic={now.topic} partId={Number(query.part) || null} slug={slug} />}
      {!before && room.kind === "announcements" && now.nextEvent && (
        <section aria-label="Next Zoom call">
          <h2 className="mb-3 text-xl font-bold">Next Zoom call</h2>
          <EventCard event={now.nextEvent} />
          <p className="mt-3"><Link href="/community/events" className="font-bold text-pink-700 hover:underline">See every event and replay</Link></p>
        </section>
      )}
      <section className="space-y-4" aria-label="Posts">
        {!before && room.kind !== "announcements" && room.kind !== "posts" && <h2 className="pt-4 text-2xl font-bold">Talk about it</h2>}
        {before && <p><Link href={`/community/rooms/${slug}`} className="font-bold text-pink-700 hover:underline">Back to the newest</Link></p>}
        {!before && canPost && <Composer room={slug} me={me} prompt={PROMPTS[room.kind]} />}
        <FeedList feed={feed} me={me} slug={slug} empty="New posts will show up here" />
      </section>
    </Page>
    </>
  );
}
