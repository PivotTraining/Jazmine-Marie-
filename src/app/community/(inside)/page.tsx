import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EventCard } from "@/components/community/event-card";
import { Empty, Page, PageBar } from "@/components/community/page";
import { PostCard } from "@/components/community/post-card";
import { cachedCall, call } from "@/lib/community/db";
import { requireCommunity } from "@/lib/community/session";
import type { Feed, Now, Shell } from "@/lib/community/types";

export const metadata = { title: "Feed" };

export default async function FeedPage({ searchParams }: { searchParams: Promise<{ sort?: string; before?: string }> }) {
  const query = await searchParams;
  const me = await requireCommunity("/community");
  const popular = query.sort === "popular";
  const before = query.before && !Number.isNaN(Date.parse(query.before)) ? query.before : null;
  const [now, shell, feed] = await Promise.all([
    cachedCall<Now>("community_now"),
    cachedCall<Shell>("community_shell"),
    call<Feed>("community_home_feed", { p_popular: popular, p_before: before }),
  ]);
  const last = feed.posts.at(-1);
  const part = now.topic?.parts.at(-1);
  const tiles = [
    { kind: "theme", title: now.theme?.title, look: "bg-pink-600 text-white" },
    { kind: "devotional", title: part?.title ?? now.topic?.title, look: "bg-berry-900 text-white" },
    { kind: "book", title: now.book?.title, look: "bg-gold-300 text-berry-900" },
  ];
  const sort = (active: boolean) => `btn btn-small ${active ? "btn-dark" : "btn-line"}`;

  return (
    <>
      <PageBar title="Feed">
        <nav aria-label="Sort" className="flex gap-2">
          <Link href="/community" aria-current={!popular ? "true" : undefined} className={sort(!popular)}>Latest</Link>
          <Link href="/community?sort=popular" aria-current={popular ? "true" : undefined} className={sort(popular)}>Popular</Link>
        </nav>
      </PageBar>
      <Page wide>
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_21rem]">
          <section aria-label="Posts" className="min-w-0 space-y-4">
            {before && <p><Link href="/community" className="font-bold text-pink-700 hover:underline">Back to the newest</Link></p>}
            {feed.posts.length ? feed.posts.map((post) => <PostCard key={post.id} post={post} isAdmin={me.isAdmin} showRoom />) : <Empty>New posts will show up here</Empty>}
            {feed.more && last && !popular && <p className="pt-2 text-center"><Link href={`/community?before=${encodeURIComponent(last.createdAt)}`} className="btn btn-line">Older posts</Link></p>}
          </section>
          <aside aria-label="This month" className="order-first grid min-w-0 gap-3 sm:grid-cols-3 xl:order-last xl:grid-cols-1 xl:gap-4">
            {tiles.map((tile) => {
              const room = shell.rooms.find((r) => r.kind === tile.kind);
              if (!room || !tile.title) return null;
              return (
                <Link key={tile.kind} href={`/community/rooms/${room.slug}`} className={`group flex flex-col rounded-3xl p-5 ${tile.look}`}>
                  <span className="font-bold opacity-90">{room.name}</span>
                  <span className="display display-as-written mt-1 text-xl sm:mt-2 sm:text-2xl">{tile.title}</span>
                  <span className="mt-auto hidden items-center gap-2 pt-4 font-bold sm:flex">Go in <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" /></span>
                </Link>
              );
            })}
            {now.nextEvent && <div className="sm:col-span-3 xl:col-span-1"><h2 className="mb-2 mt-2 text-lg font-bold">Next Zoom call</h2><EventCard event={now.nextEvent} /></div>}
          </aside>
        </div>
      </Page>
    </>
  );
}
