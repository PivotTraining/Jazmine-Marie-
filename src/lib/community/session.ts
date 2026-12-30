import { cache } from "react";
import { redirect } from "next/navigation";
import { call } from "./db";
import { CommunityError } from "./errors";
import { isTestCopy } from "./test-copy";
import type { Entry, Me } from "./types";

/** Asks the database whether she can come in. Never throws for a signed-out visitor. */
export const getEntry = cache(async (): Promise<Entry> => {
  if (!isTestCopy() && !process.env.NEXT_PUBLIC_SUPABASE_URL) return { state: "signed_out" };
  try {
    return await call<Entry>("community_enter");
  } catch (error) {
    if (error instanceof CommunityError && (error.code === "signed_out" || error.code === "no_access")) return { state: "signed_out" };
    throw error;
  }
});

/** Where a signed-out visitor goes. */
export function signInPath(path: string): string {
  const query = `redirect=${encodeURIComponent(path)}`;
  return isTestCopy() ? `/test-door?${query}` : `/login?${query}`;
}

/** The gate for every page inside the community. */
export async function requireCommunity(path: string): Promise<Me> {
  const entry = await getEntry();
  if (entry.state === "signed_out") redirect(signInPath(path));
  if (entry.state === "guidelines") redirect("/community/welcome");
  if (entry.state !== "ok" || !entry.me) redirect("/community/closed");
  return entry.me;
}

export async function requireCommunityAdmin(path: string): Promise<Me> {
  const me = await requireCommunity(path);
  if (!me.isAdmin) redirect("/community");
  return me;
}
