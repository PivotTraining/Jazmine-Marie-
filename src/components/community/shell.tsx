"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Bookmark, CalendarDays, Home, LayoutList, Menu, MessageCircle, Search, Settings, X } from "lucide-react";
import { markRead } from "@/app/community/actions";
import type { Me, RoomLink, Shell } from "@/lib/community/types";
import { Avatar } from "./avatar";

/**
 * The frame around every page: a bar across the top and the rooms down the left,
 * laid out like Jazmine's old Circle space.
 */
export function CommunityShell({ me, shell, children }: { me: Me; shell: Shell; children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState<Record<string, number>>({});
  const page = useRef<HTMLElement>(null);
  const current = pathname.startsWith("/community/rooms/") ? pathname.split("/")[3] : null;

  // Being in a room clears its number, here and in the database.
  const currentUnread = shell.rooms.find((room) => room.slug === current)?.unread ?? 0;
  useEffect(() => {
    if (!current) return;
    setSeen((before) => ({ ...before, [current]: currentUnread }));
    void markRead(current);
  }, [current, currentUnread]);

  // The page scrolls inside the frame, so start each new one at the top.
  useEffect(() => { setOpen(false); if (!window.location.hash) page.current?.scrollTo(0, 0); }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const unread = (room: RoomLink) => (room.slug === current ? 0 : Math.max(0, room.unread - (seen[room.slug] ?? 0)));
  const groups = [...new Set(shell.rooms.map((room) => room.group))];
  const row = (active: boolean) =>
    `flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 transition-colors ${active ? "bg-pink-600 font-bold text-white" : "font-medium text-berry-900 hover:bg-pink-50"}`;

  const menu = (
    <nav aria-label="Rooms" className="flex h-full flex-col gap-1 overflow-y-auto p-4">
      <Link href="/community" aria-current={pathname === "/community" ? "page" : undefined} className={row(pathname === "/community")}><LayoutList className="h-5 w-5 shrink-0" />Feed</Link>
      {groups.map((group) => (
        <div key={group} className="mt-5">
          <p className="px-3 pb-2 font-bold">{group === "General Community" ? "💗 " : ""}{group}</p>
          {shell.rooms.filter((room) => room.group === group).map((room) => {
            const count = unread(room);
            return (
              <Link key={room.slug} href={`/community/rooms/${room.slug}`} aria-current={room.slug === current ? "page" : undefined} className={row(room.slug === current)}>
                <span aria-hidden className="w-6 shrink-0 text-center text-lg leading-none">{room.emoji || "💗"}</span>
                <span className={`min-w-0 flex-1 leading-tight ${count > 0 ? "font-bold" : ""}`}>{room.name}</span>
                {count > 0 && <span className="rounded-full bg-pink-600 px-2 py-0.5 text-xs font-bold text-white" aria-label={`${count} new`}>{count > 98 ? "99+" : count}</span>}
              </Link>
            );
          })}
        </div>
      ))}
      {me.isAdmin && (
        <div className="mt-auto pt-6">
          <Link href="/community/admin" className={row(pathname.startsWith("/community/admin"))}>
            <Settings className="h-5 w-5 shrink-0" /><span className="flex-1">Run the community</span>
            {shell.openReports > 0 && <span className="rounded-full bg-gold-300 px-2 py-0.5 text-xs font-bold text-berry-900" aria-label={`${shell.openReports} ${shell.openReports === 1 ? "report" : "reports"} waiting`}>{shell.openReports}</span>}
          </Link>
        </div>
      )}
    </nav>
  );

  const onEvents = pathname.startsWith("/community/events");
  const top = (active: boolean) => `flex min-h-10 items-center rounded-full px-4 font-bold ${active ? "bg-pink-100 text-pink-700" : "text-berry-800 hover:bg-pink-50"}`;
  const icon = (href: string, label: string, Icon: typeof Bell, count = 0) => (
    <Link href={href} aria-label={count > 0 ? `${label}, ${count} new` : label} title={label} className={`relative flex h-11 w-11 items-center justify-center rounded-full ${pathname.startsWith(href) ? "bg-pink-100 text-pink-700" : "text-berry-800 hover:bg-pink-50"}`}>
      <Icon className="h-[1.35rem] w-[1.35rem]" />
      {count > 0 && <span className="absolute right-0 top-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-pink-600 px-1 text-[0.7rem] font-bold text-white ring-2 ring-white">{count > 98 ? "99+" : count}</span>}
    </Link>
  );

  return (
    <div className="flex h-[var(--oc-height)] flex-col">
      <header className="z-30 flex h-16 shrink-0 items-center gap-1 border-b border-berry-100 bg-white px-2 sm:px-5">
        <button type="button" onClick={() => setOpen(true)} aria-label="Rooms" aria-expanded={open} className="hidden h-11 w-11 items-center justify-center rounded-full hover:bg-pink-50 md:flex lg:hidden"><Menu className="h-6 w-6" /></button>
        <Link href="/community" className="display display-as-written px-2 text-[1.35rem] text-pink-600 sm:text-[1.5rem]">OvercomeHER</Link>
        <nav aria-label="Main" className="mx-auto hidden items-center gap-1 md:flex">
          <Link href="/community" className={top(!onEvents)}>Home</Link>
          <Link href="/community/events" className={top(onEvents)}>Events</Link>
        </nav>
        <div className="ml-auto flex items-center md:ml-0">
          <form action="/community/search" role="search" className="mr-1 hidden xl:block">
            <label className="relative block"><Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-berry-600" /><input name="q" type="search" aria-label="Search the community" placeholder="Search" className="h-10 w-48 rounded-full border border-berry-200 bg-white pl-10 pr-4 focus:border-pink-500 focus:outline-none focus:ring-3 focus:ring-pink-100" /></label>
          </form>
          <span className="xl:hidden">{icon("/community/search", "Search", Search)}</span>
          {icon("/community/notifications", "Notifications", Bell, shell.notices)}
          {icon("/community/messages", "Messages", MessageCircle, shell.messages)}
          <span className="hidden sm:block">{icon("/community/bookmarks", "Bookmarks", Bookmark)}</span>
          <Link href="/community/profile" aria-label="My profile" title="My profile" className="ml-1 rounded-full"><Avatar person={me} size="sm" /></Link>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-[17.5rem] shrink-0 border-r border-berry-100 bg-white lg:block">{menu}</aside>
        <main ref={page} className="min-w-0 flex-1 overflow-y-auto">{children}</main>
      </div>

      <nav aria-label="Main" className="flex h-14 shrink-0 border-t border-berry-100 bg-white md:hidden">
        <Link href="/community" className={`flex flex-1 items-center justify-center gap-2 font-bold ${pathname === "/community" ? "text-pink-600" : ""}`}><Home className="h-5 w-5" />Home</Link>
        <Link href="/community/events" className={`flex flex-1 items-center justify-center gap-2 font-bold ${onEvents ? "text-pink-600" : ""}`}><CalendarDays className="h-5 w-5" />Events</Link>
        <button type="button" onClick={() => setOpen(true)} aria-expanded={open} className={`flex flex-1 items-center justify-center gap-2 font-bold ${current ? "text-pink-600" : ""}`}><Menu className="h-5 w-5" />Rooms</button>
      </nav>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Rooms">
          <button type="button" aria-label="Close" className="absolute inset-0 bg-berry-900/60" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 flex w-80 max-w-[88vw] flex-col bg-white">
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-berry-100 pl-7 pr-3"><span className="display display-as-written text-[1.45rem] text-pink-600">OvercomeHER</span><button type="button" onClick={() => setOpen(false)} aria-label="Close" className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-pink-50"><X className="h-6 w-6" /></button></div>
            <div className="min-h-0 flex-1">{menu}</div>
          </div>
        </div>
      )}
    </div>
  );
}
