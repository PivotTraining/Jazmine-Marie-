"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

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
  const nav = useRef<HTMLElement>(null);

  // On a phone the tabs run off the side, so bring the open one into view.
  useEffect(() => {
    const strip = nav.current;
    const tab = strip?.querySelector<HTMLElement>("[aria-current]");
    if (strip && tab) strip.scrollLeft = tab.offsetLeft - strip.offsetLeft - (strip.clientWidth - tab.offsetWidth) / 2;
  }, [pathname]);

  return (
    <nav ref={nav} aria-label="Run the community" className="tab-strip flex shrink-0 gap-6 overflow-x-auto border-b border-berry-200 bg-white px-4 sm:gap-7 sm:px-8">
      {TABS.map(([href, label]) => {
        const active = href === "/community/admin" ? pathname === href : pathname.startsWith(href);
        return <Link key={href} href={href} aria-current={active ? "page" : undefined} className="tab shrink-0">{label}</Link>;
      })}
    </nav>
  );
}
