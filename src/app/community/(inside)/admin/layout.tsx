import { AdminTabs } from "@/components/community/admin-tabs";
import { Page, PageTitle } from "@/components/community/page";
import { requireCommunityAdmin } from "@/lib/community/session";

export const metadata = { title: "Run the community" };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireCommunityAdmin("/community/admin");
  return <Page><PageTitle>Run the community</PageTitle><AdminTabs />{children}</Page>;
}
