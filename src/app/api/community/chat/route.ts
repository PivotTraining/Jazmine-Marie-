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

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams;
  try {
    const chat = await call<Chat>("community_chat", {
      p_slug: query.get("room") ?? "",
      p_version: whole(query.get("version")),
      p_before: whole(query.get("before")),
    });
    return NextResponse.json(chat, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    return failure(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const input = await request.json();
    const slug = String(input?.room ?? "");
    if (input?.heart) await call("community_heart", { p_kind: "message", p_id: whole(input.heart) });
    else await call("community_send", { p_slug: slug, p_body: String(input?.body ?? ""), p_reply_to: whole(input?.replyTo) });
    return NextResponse.json(await call<Chat>("community_chat", { p_slug: slug, p_version: null, p_before: null }));
  } catch (error) {
    return failure(error);
  }
}
