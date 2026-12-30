import Link from "next/link";
import type { Person } from "@/lib/community/types";

const COLORS = ["bg-pink-500 text-white", "bg-berry-700 text-white", "bg-gold-300 text-berry-900", "bg-lav-500 text-white", "bg-pink-200 text-berry-900", "bg-sage-500 text-white"];

function initials(name: string): string {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => Array.from(part)[0]?.toUpperCase() ?? "").join("") || "?";
}

export function Avatar({ person, size = "md" }: { person: Pick<Person, "id" | "name">; size?: "sm" | "md" }) {
  let sum = 0;
  for (const char of person.id) sum = (sum * 31 + char.charCodeAt(0)) >>> 0;
  return (
    <span aria-hidden className={`flex shrink-0 items-center justify-center rounded-full font-bold ${COLORS[sum % COLORS.length]} ${size === "sm" ? "h-8 w-8 text-xs" : "h-11 w-11 text-sm"}`}>
      {initials(person.name)}
    </span>
  );
}

export function Name({ person }: { person: Person }) {
  return (
    <span className="inline-flex items-center gap-2 font-bold text-berry-900">
      <Link href={`/community/people/${person.id}`} className="hover:text-pink-700 hover:underline">{person.name}</Link>
      {person.isAdmin && <span className="rounded-full bg-pink-100 px-2 py-0.5 text-xs font-bold text-pink-700">Host</span>}
    </span>
  );
}
