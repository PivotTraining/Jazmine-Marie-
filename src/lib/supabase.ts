import { createBrowserClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let _serverSupabase: SupabaseClient | null = null;

/**
 * Server-side Supabase client using service role key.
 * Use this for API routes that need to write data (forms, webhooks).
 */
export function getServerSupabase(): SupabaseClient {
  if (!_serverSupabase) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !serviceKey) {
      throw new Error("Supabase URL and Service Role Key must be set");
    }
    _serverSupabase = createClient(url, serviceKey);
  }
  return _serverSupabase;
}

/**
 * Browser-side Supabase client using anon key.
 * Use this for client components (auth, reads). It keeps the session in
 * cookies, which is what lets the server see who is signed in.
 */
export function getBrowserSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    throw new Error("Supabase URL and Anon Key must be set");
  }
  return createBrowserClient(url, anonKey);
}

// Database types
export interface Profile {
  id: string;
  email: string;
  full_name: string;
  avatar_url: string | null;
  bio: string | null;
  created_at: string;
}

export interface Membership {
  id: string;
  user_id: string;
  stripe_subscription_id: string | null;
  status: "active" | "canceled" | "past_due" | "trialing";
  current_period_end: string | null;
}
