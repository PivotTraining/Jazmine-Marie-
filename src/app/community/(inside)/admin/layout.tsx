import { AdminTabs } from "@/components/community/admin-tabs";
import { Page, PageBar } from "@/components/community/page";
import { requireCommunityAdmin } from "@/lib/community/session";

export const metadata = { title: "Run the community" };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireCommunityAdmin("/community/admin");
  return <><PageBar title="Run the community" note="Only admins see this part." /><AdminTabs /><Page>{children}</Page></>;
}
