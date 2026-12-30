import { Sidebar } from "@/components/community/sidebar";
import { cachedCall } from "@/lib/community/db";
import { getEntry } from "@/lib/community/session";
import { isTestCopy } from "@/lib/community/test-copy";
import type { Shell } from "@/lib/community/types";

export default async function InsideLayout({ children }: { children: React.ReactNode }) {
  // Each page runs requireCommunity() itself. This only draws the menu, and only for someone who's in.
  const entry = await getEntry();
  if (entry.state !== "ok" || !entry.me) return children;
  const shell = await cachedCall<Shell>("community_shell");
  return (
    <div className="lg:flex">
      <Sidebar me={entry.me} rooms={shell.rooms} openReports={shell.openReports} topOffset={isTestCopy()} />
      <div className="min-w-0 flex-1 pb-20 lg:pb-0">{children}</div>
    </div>
  );
}
