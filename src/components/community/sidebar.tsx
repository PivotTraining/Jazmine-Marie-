"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookHeart, BookOpen, CalendarDays, FolderHeart, Home, Megaphone, Menu, MessageCircle, MessagesSquare, Settings, Sparkles, X,
  type LucideIcon,
} from "lucide-react";
import { markRead } from "@/app/community/actions";
import type { Me, RoomLink } from "@/lib/community/types";
import { Avatar } from "./avatar";

const ICONS: Record<string, LucideIcon> = { Megaphone, MessagesSquare, Sparkles, BookOpen, BookHeart, MessageCircle };

export function Sidebar({ me, rooms, openReports, topOffset }: { me: Me; rooms: RoomLink[]; openReports: number; topOffset: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState<Record<string, number>>({});
  const current = pathname.startsWith("/community/rooms/") ? pathname.split("/")[3] : null;

  // Being in a room clears its number, here and in the database.
  const currentUnread = rooms.find((room) => room.slug === current)?.unread ?? 0;
  useEffect(() => {
    if (!current) return;
    setSeen((before) => ({ ...before, [current]: currentUnread }));
    void markRead(current);
  }, [current, currentUnread]);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const unread = (room: RoomLink) => (room.slug === current ? 0 : Math.max(0, room.unread - (seen[room.slug] ?? 0)));
  const row = (active: boolean) =>
    `flex min-h-11 items-center gap-3 rounded-2xl px-3 py-2 font-semibold transition-colors ${active ? "bg-white text-pink-700" : "text-white hover:bg-pink-700"}`;
  const lounge = rooms.find((room) => room.kind === "chat");
  const height = topOffset ? "h-[calc(100dvh-2.25rem)] top-9" : "h-dvh top-0";

  const menu = (
    <nav aria-label="Community" className="flex h-full flex-col gap-1 overflow-y-auto p-4">
      <div className="mb-4 flex items-center justify-between pl-3 pt-1">
        <Link href="/community" className="display display-as-written text-[1.7rem] text-white">OvercomeHER</Link>
        <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="rounded-full p-2 text-white hover:bg-pink-700 lg:hidden"><X className="h-6 w-6" /></button>
      </div>
      <Link href="/community" className={row(pathname === "/community")}><Home className="h-5 w-5 shrink-0" />Home</Link>
      <Link href="/community/events" className={row(pathname.startsWith("/community/events"))}><CalendarDays className="h-5 w-5 shrink-0" />Zoom calls</Link>
      <Link href="/community/library" className={row(pathname === "/community/library")}><FolderHeart className="h-5 w-5 shrink-0" />Library</Link>

      <p className="mt-5 px-3 pb-1 text-sm font-bold text-pink-100">Rooms</p>
      {rooms.map((room) => {
        const Icon = ICONS[room.icon] ?? MessageCircle;
        const count = unread(room);
        return (
          <Link key={room.slug} href={`/community/rooms/${room.slug}`} className={row(room.slug === current)}>
            <Icon className="h-5 w-5 shrink-0" />
            <span className="min-w-0 flex-1 leading-tight">{room.name}</span>
            {count > 0 && (
              <span className="rounded-full bg-gold-300 px-2 py-0.5 text-xs font-bold text-berry-900" aria-label={`${count} new`}>{count > 98 ? "99+" : count}</span>
            )}
          </Link>
        );
      })}

      <div className="mt-auto space-y-1 pt-6">
        {me.isAdmin && (
          <Link href="/community/admin" className={row(pathname.startsWith("/community/admin"))}>
            <Settings className="h-5 w-5 shrink-0" /><span className="flex-1">Run the community</span>
            {openReports > 0 && <span className="rounded-full bg-gold-300 px-2 py-0.5 text-xs font-bold text-berry-900" aria-label={`${openReports} reports waiting`}>{openReports}</span>}
          </Link>
        )}
        <Link href="/community/profile" className={row(pathname === "/community/profile")}>
          <Avatar person={me} size="sm" /><span className="min-w-0 flex-1 truncate">{me.name}</span>
        </Link>
      </div>
    </nav>
  );

  const tab = (active: boolean) => `flex flex-1 flex-col items-center justify-center gap-0.5 text-xs font-bold ${active ? "text-pink-600" : "text-berry-700"}`;
  const loungeCount = lounge ? unread(lounge) : 0;

  return (
    <>
      <aside className={`sticky ${height} hidden w-72 shrink-0 bg-pink-600 lg:block`}>{menu}</aside>

      <div className="fixed inset-x-0 bottom-0 z-40 flex h-16 border-t border-berry-100 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
        <Link href="/community" className={tab(pathname === "/community")}><Home className="h-6 w-6" />Home</Link>
        {lounge && (
          <Link href={`/community/rooms/${lounge.slug}`} className={tab(current === lounge.slug)}>
            <span className="relative"><MessagesSquare className="h-6 w-6" />{loungeCount > 0 && <span className="absolute -right-1.5 -top-1 h-3 w-3 rounded-full bg-pink-500 ring-2 ring-white" />}</span>
            {lounge.name}
          </Link>
        )}
        <Link href="/community/events" className={tab(pathname.startsWith("/community/events"))}><CalendarDays className="h-6 w-6" />Calls</Link>
        <button type="button" onClick={() => setOpen(true)} aria-expanded={open} className={tab(open)}><Menu className="h-6 w-6" />Rooms</button>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Rooms">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-berry-900/60" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-[19rem] max-w-[86vw] bg-pink-600">{menu}</div>
        </div>
      )}
    </>
  );
}
