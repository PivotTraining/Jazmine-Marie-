import { CommunityShell } from "@/components/community/shell";
import { cachedCall } from "@/lib/community/db";
import { getEntry } from "@/lib/community/session";
import type { Shell } from "@/lib/community/types";

export default async function InsideLayout({ children }: { children: React.ReactNode }) {
  // Each page runs requireCommunity() itself. This only draws the menu, and only for someone who's in.
  const entry = await getEntry();
  if (entry.state !== "ok" || !entry.me) return children;
  const shell = await cachedCall<Shell>("community_shell");
  return <CommunityShell me={entry.me} shell={shell}>{children}</CommunityShell>;
}
