import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Avatar, Name } from "@/components/community/avatar";
import { CommentForm } from "@/components/community/composer";
import { ItemMenu } from "@/components/community/item-menu";
import { Page } from "@/components/community/page";
import { PostCard } from "@/components/community/post-card";
import { RichText } from "@/components/community/rich-text";
import { Ago } from "@/components/community/time";
import { call } from "@/lib/community/db";
import { requireCommunity } from "@/lib/community/session";
import type { PostWithComments } from "@/lib/community/types";

export const metadata = { title: "Post" };

export default async function PostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const me = await requireCommunity(`/community/posts/${id}`);
  if (!/^\d{1,15}$/.test(id)) notFound();
  const post = await call<PostWithComments | null>("community_post", { p_id: Number(id) });
  if (!post) notFound();

  return (
    <Page>
      <Link href={`/community/rooms/${post.room.slug}`} className="inline-flex items-center gap-2 font-bold text-pink-700 hover:underline"><ArrowLeft className="h-5 w-5" />{post.room.emoji} {post.room.name}</Link>
      <PostCard post={post} isAdmin={me.isAdmin} full />
      <section className="card space-y-6 p-5 sm:p-6">
        <h2 className="text-xl font-bold">{post.commentList.length === 0 ? "No comments yet" : post.commentList.length === 1 ? "1 comment" : `${post.commentList.length} comments`}</h2>
        {post.commentList.map((comment) => (
          <div key={comment.id} className="flex gap-3">
            <Avatar person={comment.author} />
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-baseline gap-x-2"><Name person={comment.author} /><span className="text-sm text-berry-600"><Ago iso={comment.createdAt} /></span></p>
              <RichText text={comment.body} className="mt-1 leading-relaxed text-berry-800" />
            </div>
            <ItemMenu kind="comment" id={comment.id} author={comment.author} mine={comment.mine} isAdmin={me.isAdmin} />
          </div>
        ))}
        <CommentForm post={post.id} me={me} />
      </section>
    </Page>
  );
}
