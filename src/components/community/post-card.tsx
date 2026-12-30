"use client";

import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { Bookmark, Heart, MessageCircle, Pin } from "lucide-react";
import { bookmark, editPost, heartPost } from "@/app/community/actions";
import type { Post } from "@/lib/community/types";
import { Avatar, Name } from "./avatar";
import { EventCard } from "./event-card";
import { ActionForm } from "./forms";
import { ItemMenu } from "./item-menu";
import { RichText } from "./rich-text";
import { Ago } from "./time";

const LONG = 700;

export function PostCard({ post, isAdmin, full = false, showRoom = false }: { post: Post; isAdmin: boolean; full?: boolean; showRoom?: boolean }) {
  const [editing, setEditing] = useState(false);
  const [open, setOpen] = useState(full || post.body.length <= LONG);
  const [heart, flip] = useOptimistic({ on: post.hearted, count: post.hearts }, (now) => ({ on: !now.on, count: now.count + (now.on ? -1 : 1) }));
  const [saved, setSaved] = useOptimistic(post.saved);
  const [, start] = useTransition();
  const href = `/community/posts/${post.id}`;

  return (
    <article className={`card p-5 sm:p-6 ${post.pinned ? "shadow-[0_0_0_2px_var(--color-pink-400)]" : ""}`}>
      {post.pinned && <p className="mb-3 flex items-center gap-2 text-sm font-bold text-pink-700"><Pin className="h-4 w-4" />Pinned</p>}
      <header className="flex items-start gap-3">
        <Avatar person={post.author} />
        <div className="min-w-0 flex-1">
          <Name person={post.author} />
          <p className="text-sm text-berry-600">
            <Ago iso={post.createdAt} />{post.edited && ", edited"}
            {showRoom && <> in <Link href={`/community/rooms/${post.room.slug}`} className="font-semibold text-pink-700 hover:underline">{post.room.emoji} {post.room.name}</Link></>}
          </p>
        </div>
        <ItemMenu kind="post" id={post.id} author={post.author} mine={post.mine} isAdmin={isAdmin} pinned={post.pinned} onEdit={() => setEditing(true)} />
      </header>

      {editing ? (
        <ActionForm action={editPost} submit="Save changes" className="mt-4" onSaved={() => setEditing(false)}>
          <input type="hidden" name="id" value={post.id} />
          <input name="title" defaultValue={post.title} maxLength={140} aria-label="Title" placeholder="Title (you can leave this out)" className="field mb-3 font-semibold" />
          <textarea name="body" defaultValue={post.body} required maxLength={10000} rows={6} aria-label="Post" className="field" />
          <button type="button" onClick={() => setEditing(false)} className="mt-3 block text-sm font-semibold text-berry-600 underline underline-offset-2">Never mind</button>
        </ActionForm>
      ) : (
        <div className="mt-4">
          {post.title && (full ? <h1 className="mb-2 text-2xl font-bold leading-snug">{post.title}</h1> : <h3 className="mb-2 text-xl font-bold leading-snug"><Link href={href} className="hover:text-pink-700">{post.title}</Link></h3>)}
          <RichText text={open ? post.body : `${post.body.slice(0, LONG).trimEnd()}…`} className="leading-relaxed text-berry-800" />
          {!open && <button type="button" onClick={() => setOpen(true)} className="mt-2 font-bold text-pink-700 hover:underline">Read the rest</button>}
          {post.event && <div className="mt-5 rounded-2xl bg-pink-50 p-4 sm:p-5"><EventCard event={post.event} plain showTitle={false} /></div>}
        </div>
      )}

      <footer className="mt-4 flex items-center gap-2 text-sm font-bold text-berry-700">
        <button type="button" aria-pressed={heart.on} aria-label={`${heart.on ? "Take back your heart" : "Heart this post"}, ${heart.count} so far`}
          onClick={() => start(async () => { flip(undefined); await heartPost(post.id); })}
          className="flex min-h-10 items-center gap-2 rounded-full px-3 hover:bg-pink-50">
          <Heart className={`h-5 w-5 ${heart.on ? "fill-pink-500 text-pink-500" : ""}`} />{heart.count}
        </button>
        {!full && (
          <Link href={href} className="flex min-h-10 items-center gap-2 rounded-full px-3 hover:bg-pink-50">
            <MessageCircle className="h-5 w-5" />{post.comments === 0 ? "Comment" : `${post.comments} ${post.comments === 1 ? "comment" : "comments"}`}
          </Link>
        )}
        <button type="button" aria-pressed={saved} aria-label={saved ? "Remove from your bookmarks" : "Bookmark this post"}
          onClick={() => start(async () => { setSaved(!saved); await bookmark(post.id, !saved); })}
          className="ml-auto flex h-10 w-10 items-center justify-center rounded-full hover:bg-pink-50">
          <Bookmark className={`h-5 w-5 ${saved ? "fill-pink-500 text-pink-500" : ""}`} />
        </button>
      </footer>
    </article>
  );
}
