import Link from "next/link";
import type { Feed, Me } from "@/lib/community/types";
import { Empty } from "./page";
import { PostCard } from "./post-card";

export function FeedList({ feed, me, slug, empty }: { feed: Feed; me: Me; slug: string; empty: string }) {
  const last = feed.posts.at(-1);
  if (!feed.pinned.length && !feed.posts.length) return <Empty>{empty}</Empty>;
  return (
    <div className="space-y-4">
      {[...feed.pinned, ...feed.posts].map((post) => <PostCard key={post.id} post={post} isAdmin={me.isAdmin} />)}
      {feed.more && last && (
        <p className="pt-2 text-center"><Link href={`/community/rooms/${slug}?before=${encodeURIComponent(last.createdAt)}`} className="btn btn-line">Older posts</Link></p>
      )}
    </div>
  );
}
