import { NextRequest, NextResponse } from "next/server";
import { getSessionSupabase } from "@/lib/supabase-session";

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();
    if (!email || !password) return NextResponse.json({ error: "Email and password are required" }, { status: 400 });

    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      return NextResponse.json({ error: "Sign in is temporarily unavailable" }, { status: 503 });
    }

    const supabase = await getSessionSupabase();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error?.code === "email_not_confirmed") {
      return NextResponse.json({ error: "Please confirm your email first. The link is in your inbox." }, { status: 401 });
    }
    if (error || !data.session) return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Password sign in failed", error);
    return NextResponse.json({ error: "Sign in failed. Please try again." }, { status: 500 });
  }
}
