"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  ["/community/admin", "To do"],
  ["/community/admin/month", "Theme and book"],
  ["/community/admin/topics", "The Word and the Work"],
  ["/community/admin/calls", "Zoom calls"],
  ["/community/admin/library", "Library"],
  ["/community/admin/rooms", "Rooms"],
  ["/community/admin/members", "Members"],
  ["/community/admin/reports", "Reports"],
] as const;

export function AdminTabs() {
  const pathname = usePathname();
  return (
    <nav aria-label="Run the community" className="flex flex-wrap gap-2">
      {TABS.map(([href, label]) => {
        const active = href === "/community/admin" ? pathname === href : pathname.startsWith(href);
        return <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`btn btn-small ${active ? "btn-dark" : "btn-line"}`}>{label}</Link>;
      })}
    </nav>
  );
}
