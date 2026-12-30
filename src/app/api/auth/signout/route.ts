import { NextRequest, NextResponse } from "next/server";
import { getSessionSupabase } from "@/lib/supabase-session";

export async function POST(request: NextRequest) {
  try {
    const supabase = await getSessionSupabase();
    await supabase.auth.signOut({ scope: "local" });
  } catch (error) {
    console.error("Sign out failed", error);
  }
  return NextResponse.redirect(new URL("/", request.url), 303);
}
