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
    { kind: "theme", title: now.theme?.title },
    { kind: "devotional", title: part?.title ?? now.topic?.title },
    { kind: "book", title: now.book?.title },
  ];
  const month = tiles.flatMap((tile) => {
    const room = shell.rooms.find((r) => r.kind === tile.kind);
    return room && tile.title ? [{ ...tile, room }] : [];
  });

  return (
    <>
      <PageBar title="Feed">
        <nav aria-label="Sort" className="flex gap-5">
          <Link href="/community" aria-current={!popular ? "true" : undefined} className="tab">Latest</Link>
          <Link href="/community?sort=popular" aria-current={popular ? "true" : undefined} className="tab">Popular</Link>
        </nav>
      </PageBar>
      <Page wide>
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_21rem]">
          <section aria-label="Posts" className="min-w-0 space-y-4">
            {before && <p><Link href="/community" className="font-semibold text-pink-700 hover:underline">Back to the newest</Link></p>}
            {feed.posts.length ? feed.posts.map((post) => <PostCard key={post.id} post={post} isAdmin={me.isAdmin} showRoom />) : <Empty>New posts will show up here</Empty>}
            {feed.more && last && !popular && <p className="pt-2 text-center"><Link href={`/community?before=${encodeURIComponent(last.createdAt)}`} className="btn btn-line">Older posts</Link></p>}
          </section>
          <aside aria-label="This month" className="order-first min-w-0 space-y-6 xl:order-last">
            {month.length > 0 && (
              <section className="card overflow-hidden">
                <h2 className="sr-only">This month</h2>
                {month.map(({ kind, title, room }, index) => (
                  <Link key={kind} href={`/community/rooms/${room.slug}`} className={`group flex items-center gap-4 px-5 ${index === 0 ? "bg-berry-900 py-6 text-white" : "border-t border-berry-200 py-4 hover:bg-berry-50"}`}>
                    <span className="min-w-0 flex-1">
                      <span className={`block text-sm ${index === 0 ? "text-pink-300" : "text-berry-500"}`}>{room.name}</span>
                      <span className={`mt-1 block text-balance ${index === 0 ? "text-[1.6rem] font-bold leading-[1.12] tracking-[-0.03em]" : "text-lg font-semibold leading-snug"}`}>{title}</span>
                    </span>
                    <ArrowRight strokeWidth={1.75} className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1" />
                  </Link>
                ))}
              </section>
            )}
            {now.nextEvent && <div><h2 className="mb-3 text-lg">Next Zoom call</h2><EventCard event={now.nextEvent} /></div>}
          </aside>
        </div>
      </Page>
    </>
  );
}
