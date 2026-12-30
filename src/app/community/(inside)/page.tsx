import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EventCard } from "@/components/community/event-card";
import { Page } from "@/components/community/page";
import { PostCard } from "@/components/community/post-card";
import { cachedCall, call } from "@/lib/community/db";
import { requireCommunity } from "@/lib/community/session";
import type { Feed, Now, Shell } from "@/lib/community/types";

export const metadata = { title: "Home" };

export default async function CommunityHome() {
  const me = await requireCommunity("/community");
  const [now, shell] = await Promise.all([cachedCall<Now>("community_now"), cachedCall<Shell>("community_shell")]);
  const room = (kind: string) => shell.rooms.find((r) => r.kind === kind);
  const news = room("announcements");
  const lounge = room("chat");
  const feed = news ? await call<Feed>("community_feed", { p_slug: news.slug, p_before: null }) : null;
  const latest = feed ? [...feed.pinned, ...feed.posts].slice(0, 3) : [];
  const part = now.topic?.parts.at(-1);

  const tiles = [
    { kind: "theme", label: "This month's healing theme", title: now.theme?.title, empty: "The theme goes up soon.", look: "bg-pink-600 text-white", small: "text-pink-100" },
    { kind: "devotional", label: "The Word and the Work", title: part ? part.title : now.topic?.title, empty: "The next topic goes up soon.", look: "bg-berry-900 text-white", small: "text-pink-200" },
    { kind: "book", label: "We're reading", title: now.book?.title, empty: "The next book goes up soon.", look: "bg-gold-300 text-berry-900", small: "text-berry-800" },
  ];

  return (
    <Page wide>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="display display-as-written text-4xl text-berry-900 sm:text-6xl">Hey, {me.name.split(" ")[0]}</h1>
        {lounge && <Link href={`/community/rooms/${lounge.slug}`} className="btn btn-pink">Go to {lounge.name}<ArrowRight className="h-5 w-5" /></Link>}
      </header>

      <div className="grid gap-4 md:grid-cols-3">
        {tiles.map((tile) => {
          const target = room(tile.kind);
          if (!target) return null;
          return (
            <Link key={tile.kind} href={`/community/rooms/${target.slug}`} className={`group flex min-h-52 flex-col rounded-3xl p-6 ${tile.look}`}>
              <span className={`font-bold ${tile.small}`}>{tile.label}</span>
              <span className="display display-as-written mt-3 text-[1.7rem]">{tile.title ?? tile.empty}</span>
              <span className="mt-auto flex items-center gap-2 pt-5 font-bold">Go in <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" /></span>
            </Link>
          );
        })}
      </div>

      <div className="grid items-start gap-6 pt-4 lg:grid-cols-[1.15fr_1fr]">
        <section>
          <h2 className="mb-4 text-2xl font-bold">Latest news</h2>
          <div className="space-y-4">
            {latest.length ? latest.map((post) => <PostCard key={post.id} post={post} isAdmin={me.isAdmin} />) : <p className="card p-6 text-berry-700">No announcements yet.</p>}
          </div>
        </section>
        <section>
          <h2 className="mb-4 text-2xl font-bold">Next Zoom call</h2>
          {now.nextEvent ? <EventCard event={now.nextEvent} /> : <p className="card p-6 text-berry-700">Nothing on the calendar yet. New calls show up in Announcements.</p>}
        </section>
      </div>
    </Page>
  );
}
