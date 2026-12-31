import { NextRequest, NextResponse } from "next/server";
import { calendarFile } from "@/lib/community/calendar";
import { call } from "@/lib/community/db";
import { CommunityError } from "@/lib/community/errors";
import type { CommunityEvent } from "@/lib/community/types";

/** The calendar file for one call. Only a member can open it, because it holds the Zoom link. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d{1,15}$/.test(id)) return new NextResponse("Not found", { status: 404 });
  try {
    const event = await call<CommunityEvent | null>("community_event", { p_id: Number(id) });
    if (!event) return new NextResponse("Not found", { status: 404 });
    return new NextResponse(calendarFile(event, request.nextUrl.hostname), {
      headers: {
        "Content-Type": "text/calendar; charset=utf-8",
        "Content-Disposition": `attachment; filename="overcomeher-call-${event.id}.ics"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    if (error instanceof CommunityError) return new NextResponse(error.message, { status: 403 });
    throw error;
  }
}
