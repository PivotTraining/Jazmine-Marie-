import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

/**
 * Supabase client that acts as the signed-in member, for server components and
 * route handlers. The session lives in cookies that @supabase/ssr reads and
 * renews, so a member stays signed in after the first hour.
 *
 * Create one per request. Never keep it in a module variable.
 */
export async function getSessionSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) throw new Error("Supabase URL and Anon Key must be set");

  const cookieStore = await cookies();
  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Server components can't write cookies. src/proxy.ts renews the
          // session before they render, so there is nothing to do here.
        }
      },
    },
  });
}
