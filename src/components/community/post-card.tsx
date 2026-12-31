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
    <article className="card p-5 sm:p-6">
      {post.pinned && <p className="mb-3 flex items-center gap-2 text-sm font-medium text-berry-500"><Pin className="h-4 w-4" />Pinned</p>}
      <header className="flex items-start gap-3">
        <Avatar person={post.author} />
        <div className="min-w-0 flex-1">
          <Name person={post.author} />
          <p className="text-sm text-berry-500">
            <Ago iso={post.createdAt} />{post.edited && ", edited"}
            {showRoom && <> in <Link href={`/community/rooms/${post.room.slug}`} className="font-medium text-berry-800 underline decoration-berry-300 underline-offset-2 hover:decoration-berry-900">{post.room.name}</Link></>}
          </p>
        </div>
        <ItemMenu kind="post" id={post.id} author={post.author} mine={post.mine} isAdmin={isAdmin} pinned={post.pinned} onEdit={() => setEditing(true)} />
      </header>

      {editing ? (
        <ActionForm action={editPost} submit="Save changes" className="mt-4" onSaved={() => setEditing(false)}>
          <input type="hidden" name="id" value={post.id} />
          <input name="title" defaultValue={post.title} maxLength={140} aria-label="Title" placeholder="Title (you can leave this out)" className="field mb-3 font-medium" />
          <textarea name="body" defaultValue={post.body} required maxLength={10000} rows={6} aria-label="Post" className="field" />
          <button type="button" onClick={() => setEditing(false)} className="mt-3 block text-sm font-medium text-berry-600 underline underline-offset-2">Never mind</button>
        </ActionForm>
      ) : (
        <div className="mt-4">
          {post.title && (full ? <h1 className="mb-2 text-[1.75rem] leading-tight">{post.title}</h1> : <h3 className="mb-1.5 text-xl leading-snug"><Link href={href} className="hover:text-pink-700">{post.title}</Link></h3>)}
          <RichText text={open ? post.body : `${post.body.slice(0, LONG).trimEnd()}…`} className="leading-relaxed text-berry-800" />
          {!open && <button type="button" onClick={() => setOpen(true)} className="mt-2 font-semibold text-pink-700 hover:underline">Read the rest</button>}
          {post.event && <div className="mt-5 border-t border-berry-200 pt-5"><EventCard event={post.event} plain showTitle={false} /></div>}
        </div>
      )}

      <footer className="-mx-3 -mb-2 mt-3 flex items-center text-sm font-medium text-berry-600">
        <button type="button" aria-pressed={heart.on} aria-label={`${heart.on ? "Take back your heart" : "Heart this post"}, ${heart.count} so far`}
          onClick={() => start(async () => { flip(undefined); await heartPost(post.id); })}
          className="flex min-h-11 items-center gap-2 rounded-lg px-3 hover:bg-berry-50">
          <Heart strokeWidth={1.75} className={`h-5 w-5 ${heart.on ? "fill-pink-600 text-pink-600" : ""}`} />{heart.count}
        </button>
        {!full && (
          <Link href={href} className="flex min-h-11 items-center gap-2 rounded-lg px-3 hover:bg-berry-50">
            <MessageCircle strokeWidth={1.75} className="h-5 w-5" />{post.comments === 0 ? "Comment" : `${post.comments} ${post.comments === 1 ? "comment" : "comments"}`}
          </Link>
        )}
        <button type="button" aria-pressed={saved} aria-label={saved ? "Remove from your bookmarks" : "Bookmark this post"}
          onClick={() => start(async () => { setSaved(!saved); await bookmark(post.id, !saved); })}
          className="ml-auto flex h-11 w-11 items-center justify-center rounded-lg hover:bg-berry-50">
          <Bookmark strokeWidth={1.75} className={`h-5 w-5 ${saved ? "fill-pink-600 text-pink-600" : ""}`} />
        </button>
      </footer>
    </article>
  );
}
