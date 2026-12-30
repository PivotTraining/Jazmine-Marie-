import { NextRequest, NextResponse } from "next/server";
import { safeRedirectPath } from "@/lib/safe-redirect";
import { getSessionSupabase } from "@/lib/supabase-session";

/**
 * Where Google, Facebook and the confirm-your-email link send people back to.
 * getSessionSupabase() writes the session cookies onto the response.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = safeRedirectPath(searchParams.get("next"));

  if (code) {
    try {
      const supabase = await getSessionSupabase();
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) return NextResponse.redirect(`${origin}${next}`);
      console.error("Sign-in link could not be completed", error.message);
    } catch (error) {
      console.error("Sign-in callback failed", error);
    }
  }

  // Happens when she opens the confirmation email on a different device from
  // the one she signed up on. Her email is still confirmed, so she can sign in.
  const loginUrl = new URL("/login", origin);
  loginUrl.searchParams.set("error", "auth_failed");
  loginUrl.searchParams.set("redirect", next);
  return NextResponse.redirect(loginUrl);
}
