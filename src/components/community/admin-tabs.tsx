"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  ["/community/admin", "To do"],
  ["/community/admin/month", "Theme and book"],
  ["/community/admin/topics", "The Word + The Work"],
  ["/community/admin/calls", "Zoom calls"],
  ["/community/admin/library", "Library"],
  ["/community/admin/rooms", "Rooms"],
  ["/community/admin/members", "Members"],
  ["/community/admin/reports", "Reports"],
] as const;

export function AdminTabs() {
  const pathname = usePathname();
  return (
    <nav aria-label="Run the community" className="-mx-4 flex gap-6 overflow-x-auto border-b border-berry-200 px-4 sm:mx-0 sm:flex-wrap sm:gap-x-7 sm:px-0">
      {TABS.map(([href, label]) => {
        const active = href === "/community/admin" ? pathname === href : pathname.startsWith(href);
        return <Link key={href} href={href} aria-current={active ? "page" : undefined} className="tab shrink-0">{label}</Link>;
      })}
    </nav>
  );
}
