import { redirect } from "next/navigation";

export interface CurrentUser {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
}

export interface CurrentMembership {
  status: "active" | "trialing";
  currentPeriodEnd: string | null;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
      process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  if (!isSupabaseConfigured()) return null;

  try {
    const { getSessionSupabase } = await import("./supabase-session");
    const supabase = await getSessionSupabase();
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) return null;

    return {
      id: user.id,
      email: user.email ?? "",
      fullName: (user.user_metadata?.full_name as string | undefined) ?? user.email?.split("@")[0] ?? "",
      avatarUrl: (user.user_metadata?.avatar_url as string | undefined) ?? null,
    };
  } catch {
    return null;
  }
}

/** The member's paid or trial membership, or null if she doesn't have one. */
export async function getCurrentMembership(userId: string): Promise<CurrentMembership | null> {
  if (!isSupabaseConfigured()) return null;

  try {
    const { getServerSupabase } = await import("./supabase");
    const { data, error } = await getServerSupabase()
      .from("memberships")
      .select("status, current_period_end")
      .eq("user_id", userId)
      .in("status", ["active", "trialing"])
      .maybeSingle();

    if (error || !data) return null;
    return { status: data.status, currentPeriodEnd: data.current_period_end };
  } catch {
    return null;
  }
}

/**
 * Gate for every page inside the Circle. There is one membership and it opens
 * everything, so a page only needs to know that she has it.
 *
 * Not signed in goes to sign-in, signed in without a membership goes to join.
 */
export async function requireMember(path: string): Promise<{ user: CurrentUser; membership: CurrentMembership }> {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?redirect=${encodeURIComponent(path)}`);

  const membership = await getCurrentMembership(user.id);
  if (!membership) redirect("/overcomeher/join");

  return { user, membership };
}
