import { NextRequest, NextResponse } from "next/server";
import { call } from "@/lib/community/db";
import { CommunityError } from "@/lib/community/errors";
import type { Chat } from "@/lib/community/types";

// The open chat asks this every few seconds. When nothing is new, the answer is one number.

function failure(error: unknown) {
  if (error instanceof CommunityError) {
    const closed = error.code === "signed_out" || error.code === "no_access" || error.code === "guidelines";
    return NextResponse.json({ error: error.message, closed }, { status: closed ? 403 : 400 });
  }
  console.error("Chat request failed", error);
  return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
}

const whole = (value: unknown) => {
  if (value === null || value === undefined || value === "") return null;
  const number = Number(value);
  return Number.isSafeInteger(number) && number >= 0 ? number : null;
};

/** A room's chat, or a private conversation when there's a thread number. */
function read(room: string | null, thread: number | null, version: number | null, before: number | null): Promise<Chat> {
  return thread
    ? call<Chat>("community_dm", { p_thread: thread, p_version: version, p_before: before })
    : call<Chat>("community_chat", { p_slug: room ?? "", p_version: version, p_before: before });
}

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams;
  try {
    const chat = await read(query.get("room"), whole(query.get("thread")), whole(query.get("version")), whole(query.get("before")));
    return NextResponse.json(chat, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    return failure(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const input = await request.json();
    const thread = whole(input?.thread);
    const room = String(input?.room ?? "");
    const body = String(input?.body ?? "");
    const replyTo = whole(input?.replyTo);
    if (thread) await call("community_send_dm", { p_thread: thread, p_body: body, p_reply_to: replyTo });
    else if (input?.heart) await call("community_heart", { p_kind: "message", p_id: whole(input.heart) });
    else await call("community_send", { p_slug: room, p_body: body, p_reply_to: replyTo });
    return NextResponse.json(await read(room, thread, null, null));
  } catch (error) {
    return failure(error);
  }
}
