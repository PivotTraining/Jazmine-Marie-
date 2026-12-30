"use client";

import { useState } from "react";
import { addComment, addPost } from "@/app/community/actions";
import type { Person } from "@/lib/community/types";
import { Avatar } from "./avatar";
import { ActionForm } from "./forms";

export function Composer({ room, me, prompt }: { room: string; me: Person; prompt: string }) {
  const [open, setOpen] = useState(false);
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="card flex w-full items-center gap-3 p-4 text-left text-berry-600 hover:shadow-[0_0_0_2px_var(--color-pink-400)]">
        <Avatar person={me} /><span className="font-medium">{prompt}</span>
      </button>
    );
  }
  return (
    <div className="card p-5 sm:p-6">
      <ActionForm action={addPost} submit="Post" clearOnSave onSaved={() => setOpen(false)}>
        <input type="hidden" name="room" value={room} />
        <input name="title" maxLength={140} aria-label="Title" placeholder="Title (you can leave this out)" className="field mb-3 font-semibold" />
        <textarea name="body" required maxLength={10000} rows={5} autoFocus aria-label="Your post" placeholder={prompt} className="field" />
      </ActionForm>
      <button type="button" onClick={() => setOpen(false)} className="mt-3 text-sm font-semibold text-berry-600 underline underline-offset-2">Never mind</button>
    </div>
  );
}

export function CommentForm({ post, me }: { post: number; me: Person }) {
  return (
    <div className="flex gap-3">
      <Avatar person={me} />
      <ActionForm action={addComment} submit="Comment" small clearOnSave className="min-w-0 flex-1">
        <input type="hidden" name="post" value={post} />
        <textarea name="body" required maxLength={4000} rows={3} aria-label="Your comment" placeholder="Write a comment" className="field" />
      </ActionForm>
    </div>
  );
}
