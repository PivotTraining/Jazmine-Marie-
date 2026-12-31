import { BookOpen, DoorOpen, FolderOpen, Hash, Megaphone, MessagesSquare, ScrollText, Sprout, type LucideIcon } from "lucide-react";
import type { RoomKind } from "@/lib/community/types";

const ICONS: Record<RoomKind, LucideIcon> = {
  posts: Hash, chat: MessagesSquare, announcements: Megaphone, library: FolderOpen, book: BookOpen, theme: Sprout, devotional: ScrollText,
};

/** One plain line icon for each kind of room. */
export function RoomIcon({ slug, kind, className = "h-5 w-5" }: { slug: string; kind: RoomKind; className?: string }) {
  const Icon = slug === "start-here" ? DoorOpen : ICONS[kind];
  return <Icon aria-hidden strokeWidth={1.75} className={`shrink-0 ${className}`} />;
}
