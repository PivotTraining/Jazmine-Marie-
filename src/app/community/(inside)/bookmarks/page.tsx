import { Empty, Page, PageBar } from "@/components/community/page";
import { PostCard } from "@/components/community/post-card";
import { call } from "@/lib/community/db";
import { requireCommunity } from "@/lib/community/session";
import type { Post } from "@/lib/community/types";

export const metadata = { title: "Bookmarks" };

export default async function BookmarksPage() {
  const me = await requireCommunity("/community/bookmarks");
  const posts = await call<Post[]>("community_saved");
  return (
    <>
      <PageBar title="Bookmarks" note="Only you can see what you've saved." />
      <Page>{posts.length ? posts.map((post) => <PostCard key={post.id} post={post} isAdmin={me.isAdmin} showRoom />) : <Empty>Tap the bookmark on any post to keep it here</Empty>}</Page>
    </>
  );
}
