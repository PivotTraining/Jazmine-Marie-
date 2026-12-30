import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChatRoom } from "@/components/community/chat-room";
import { Composer } from "@/components/community/composer";
import { EventCard } from "@/components/community/event-card";
import { FeedList } from "@/components/community/feed";
import { Page, PageTitle } from "@/components/community/page";
import { BookPanel, ThemePanel } from "@/components/community/month-panels";
import { TopicView } from "@/components/community/topic-view";
import { cachedCall, call } from "@/lib/community/db";
import { getEntry, requireCommunity } from "@/lib/community/session";
import { isTestCopy } from "@/lib/community/test-copy";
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
    return (
      <div className={isTestCopy() ? "h-[calc(100dvh-2.25rem-4rem)] lg:h-[calc(100dvh-2.25rem)]" : "h-[calc(100dvh-4rem)] lg:h-dvh"}>
        <ChatRoom key={slug} room={slug} name={room.name} description={room.description} first={first} isAdmin={me.isAdmin} />
      </div>
    );
  }

  const before = query.before && !Number.isNaN(Date.parse(query.before)) ? query.before : null;
  const [feed, now] = await Promise.all([
    call<Feed>("community_feed", { p_slug: slug, p_before: before }),
    cachedCall<Now>("community_now"),
  ]);
  const canPost = room.kind !== "announcements" || me.isAdmin;
  // Capital letters are part of these names, so they aren't changed to all caps.
  const asWritten = /[a-z][A-Z]|[A-Z]{2}[a-z]/.test(room.name);

  return (
    <Page>
      <PageTitle note={room.description} asWritten={asWritten}>{room.name}</PageTitle>
      {!before && room.kind === "theme" && <ThemePanel theme={now.theme} />}
      {!before && room.kind === "book" && <BookPanel book={now.book} />}
      {!before && room.kind === "devotional" && <TopicView topic={now.topic} partId={Number(query.part) || null} slug={slug} />}
      {!before && room.kind === "announcements" && now.nextEvent && (
        <section aria-label="Next Zoom call">
          <h2 className="mb-3 text-xl font-bold">Next Zoom call</h2>
          <EventCard event={now.nextEvent} />
          <p className="mt-3"><Link href="/community/events" className="font-bold text-pink-700 hover:underline">See every call and replay</Link></p>
        </section>
      )}
      <section className="space-y-4" aria-label="Posts">
        {!before && room.kind !== "announcements" && room.kind !== "posts" && <h2 className="pt-4 text-2xl font-bold">Talk about it</h2>}
        {before && <p><Link href={`/community/rooms/${slug}`} className="font-bold text-pink-700 hover:underline">Back to the newest</Link></p>}
        {!before && canPost && <Composer room={slug} me={me} prompt={PROMPTS[room.kind]} />}
        <FeedList feed={feed} me={me} slug={slug} empty={canPost ? "No posts yet. You can start it." : "No announcements yet."} />
      </section>
    </Page>
  );
}
