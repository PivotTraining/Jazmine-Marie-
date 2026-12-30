"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { call } from "@/lib/community/db";
import { CommunityError } from "@/lib/community/errors";
import { addMonths, easternToIso, todayEastern } from "@/lib/community/dates";
import type { ActionResult, TargetKind } from "@/lib/community/types";

// Anyone can post anything to a server action, so nothing here trusts its
// input. The database functions check who she is and what she may do.

const text = (form: FormData, name: string) => String(form.get(name) ?? "").trim();
const idOrNull = (value: unknown) => {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
};

async function run(work: () => Promise<unknown>, message?: string): Promise<ActionResult> {
  try {
    await work();
  } catch (error) {
    if (error instanceof CommunityError) return { ok: false, message: error.message, at: Date.now() };
    console.error("Community action failed", error);
    return { ok: false, message: "Something went wrong. Please try again.", at: Date.now() };
  }
  revalidatePath("/community", "layout");
  return { ok: true, message, at: Date.now() };
}

// Members ------------------------------------------------------------------

export async function acceptGuidelines() {
  await call("community_accept_guidelines");
  redirect("/community");
}

export async function addPost(_: ActionResult | null, form: FormData): Promise<ActionResult> {
  return run(() => call("community_add_post", { p_slug: text(form, "room"), p_title: text(form, "title"), p_body: text(form, "body") }));
}

export async function editPost(_: ActionResult | null, form: FormData): Promise<ActionResult> {
  return run(() => call("community_edit_post", { p_id: idOrNull(form.get("id")), p_title: text(form, "title"), p_body: text(form, "body") }));
}

export async function addComment(_: ActionResult | null, form: FormData): Promise<ActionResult> {
  return run(() => call("community_add_comment", { p_post: idOrNull(form.get("post")), p_body: text(form, "body") }));
}

export async function heartPost(id: number): Promise<ActionResult> {
  return run(() => call("community_heart", { p_kind: "post", p_id: idOrNull(id) }));
}

export async function setGoing(eventId: number, going: boolean): Promise<ActionResult> {
  return run(() => call("community_rsvp", { p_event: idOrNull(eventId), p_going: Boolean(going) }));
}

export async function markRead(slug: string): Promise<void> {
  try {
    await call("community_mark_read", { p_slug: String(slug) });
  } catch {
    // A missed read mark only means the number stays a little longer.
  }
}

export async function removeItem(kind: TargetKind, id: number): Promise<ActionResult> {
  return run(() => call("community_remove", { p_kind: String(kind), p_id: idOrNull(id) }), "Taken down.");
}

export async function reportItem(kind: TargetKind, id: number, reason: string, note: string): Promise<ActionResult> {
  return run(
    () => call("community_report", { p_kind: String(kind), p_id: idOrNull(id), p_reason: String(reason), p_note: String(note ?? "") }),
    "Thank you. An admin will look at it. She won't be told who reported it."
  );
}

export async function hideMember(id: string, hide: boolean): Promise<ActionResult> {
  return run(() => call("community_hide_member", { p_user: String(id), p_hide: Boolean(hide) }));
}

export async function bookmark(postId: number, saved: boolean): Promise<ActionResult> {
  return run(() => call("community_bookmark", { p_post: idOrNull(postId), p_saved: Boolean(saved) }));
}

export async function noticesRead(): Promise<void> {
  await run(() => call("community_notices_read"));
}

export async function threadRead(threadId: number): Promise<void> {
  await run(() => call("community_read_thread", { p_thread: idOrNull(threadId) }));
}

/** Opens the private conversation with someone, starting it if there isn't one. */
export async function messageMember(id: string): Promise<ActionResult> {
  let thread = 0;
  const result = await run(async () => { thread = await call<number>("community_open_thread", { p_to: String(id) }); });
  if (result.ok) redirect(`/community/messages/${thread}`);
  return result;
}

export async function saveProfile(_: ActionResult | null, form: FormData): Promise<ActionResult> {
  return run(() => call("community_update_me", { p_name: text(form, "name"), p_bio: text(form, "bio"), p_takes_messages: form.get("messages") === "on" }), "Saved.");
}

// Admins -------------------------------------------------------------------

export async function pinPost(id: number, pinned: boolean): Promise<ActionResult> {
  return run(() => call("community_pin", { p_post: idOrNull(id), p_pinned: Boolean(pinned) }));
}

/** Months come from a list on the page: this month and the next few. */
function month(form: FormData): string {
  const value = text(form, "month");
  return /^\d{4}-\d{2}-01$/.test(value) ? value : addMonths(todayEastern(), 0);
}

export async function saveTheme(_: ActionResult | null, form: FormData): Promise<ActionResult> {
  return run(
    () => call("community_save_theme", {
      p_month: month(form), p_title: text(form, "title"), p_intro: text(form, "intro"),
      p_scripture: text(form, "scripture"), p_questions: text(form, "questions"),
    }),
    "Theme saved."
  );
}

export async function saveBook(_: ActionResult | null, form: FormData): Promise<ActionResult> {
  return run(
    () => call("community_save_book", {
      p_month: month(form), p_title: text(form, "title"), p_author: text(form, "author"),
      p_note: text(form, "note"), p_plan: text(form, "plan"), p_link: text(form, "link"),
    }),
    "Book saved."
  );
}

export async function saveEvent(_: ActionResult | null, form: FormData): Promise<ActionResult> {
  const id = idOrNull(form.get("id"));
  const day = text(form, "day");
  const time = text(form, "time");
  const minutes = Number(form.get("minutes"));
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !/^\d{2}:\d{2}/.test(time) || !(minutes >= 15 && minutes <= 600)) {
    return { ok: false, message: "Pick a day, a start time and how long it runs.", at: Date.now() };
  }
  const starts = easternToIso(day, time.slice(0, 5));
  const announce = form.get("announce") === "on";
  return run(
    () => call("community_save_event", {
      p_id: id, p_title: text(form, "title"), p_description: text(form, "description"),
      p_starts: starts, p_ends: new Date(new Date(starts).getTime() + minutes * 60000).toISOString(),
      p_zoom: text(form, "zoom"), p_recording: text(form, "recording"), p_announce: announce,
    }),
    announce ? "Saved, and posted in Announcements." : "Saved."
  );
}

export async function cancelEvent(id: number, cancelled: boolean): Promise<ActionResult> {
  return run(() => call("community_cancel_event", { p_id: idOrNull(id), p_cancelled: Boolean(cancelled) }));
}

export async function saveTopic(_: ActionResult | null, form: FormData): Promise<ActionResult> {
  return run(
    () => call("community_save_topic", {
      p_id: idOrNull(form.get("id")), p_title: text(form, "title"), p_summary: text(form, "summary"),
      p_starts: text(form, "starts") || null, p_ends: text(form, "ends") || null, p_published: form.get("published") === "on",
    }),
    "Topic saved."
  );
}

export async function savePart(_: ActionResult | null, form: FormData): Promise<ActionResult> {
  return run(
    () => call("community_save_part", {
      p_id: idOrNull(form.get("id")), p_topic: idOrNull(form.get("topic")), p_title: text(form, "title"), p_opens: text(form, "opens") || null,
      p_ref: text(form, "ref"), p_scripture: text(form, "scripture"), p_word: text(form, "word"), p_work: text(form, "work"),
      p_practice: text(form, "practice"), p_journal: text(form, "journal"), p_sources: text(form, "sources"),
    }),
    "Part saved."
  );
}

export async function saveResource(_: ActionResult | null, form: FormData): Promise<ActionResult> {
  return run(
    () => call("community_save_resource", {
      p_id: idOrNull(form.get("id")), p_title: text(form, "title"), p_description: text(form, "description"),
      p_kind: text(form, "kind"), p_url: text(form, "url"),
    }),
    "Saved to the library."
  );
}

export async function deleteItem(kind: "topic" | "part" | "resource", id: number): Promise<ActionResult> {
  return run(() => call("community_delete_item", { p_kind: String(kind), p_id: idOrNull(id) }), "Deleted.");
}

export async function saveRoom(_: ActionResult | null, form: FormData): Promise<ActionResult> {
  const order = Number(form.get("order"));
  return run(
    () => call("community_save_room", {
      p_slug: text(form, "slug") || null, p_name: text(form, "name"), p_emoji: text(form, "emoji"), p_group: text(form, "group"), p_description: text(form, "description"),
      p_kind: text(form, "kind") || "posts", p_order: Number.isInteger(order) ? order : 100, p_admins_only: form.get("adminsOnly") === "on", p_hidden: form.get("hidden") === "on",
    }),
    "Room saved."
  );
}

export async function keepReported(reportId: number): Promise<ActionResult> {
  return run(() => call("community_keep", { p_report: idOrNull(reportId) }), "Kept up.");
}

export async function restoreItem(kind: TargetKind, id: number): Promise<ActionResult> {
  return run(() => call("community_restore", { p_kind: String(kind), p_id: idOrNull(id) }), "Put back.");
}

export async function blockMember(id: string, reason: string, removeAll: boolean): Promise<ActionResult> {
  return run(() => call("community_block", { p_user: String(id), p_reason: String(reason ?? ""), p_remove_all: Boolean(removeAll) }), "Blocked.");
}

export async function unblockMember(id: string): Promise<ActionResult> {
  return run(() => call("community_unblock", { p_user: String(id) }), "Unblocked.");
}

export async function setAdmin(id: string, admin: boolean): Promise<ActionResult> {
  return run(() => call("community_set_admin", { p_user: String(id), p_admin: Boolean(admin) }));
}
