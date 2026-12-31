import Link from "next/link";
import type { Person } from "@/lib/community/types";

// Three quiet grays, so a page full of women reads as calm. A host stands out in ink.
const TONES = ["bg-berry-200", "bg-[#E6DAD3]", "bg-[#D5D6CF]"];

function initials(name: string): string {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => Array.from(part)[0]?.toUpperCase() ?? "").join("") || "?";
}

export function Avatar({ person, size = "md" }: { person: Pick<Person, "id" | "name"> & { isAdmin?: boolean }; size?: "sm" | "md" }) {
  let sum = 0;
  for (const char of person.id) sum = (sum * 31 + char.charCodeAt(0)) >>> 0;
  return (
    <span aria-hidden className={`flex shrink-0 items-center justify-center rounded-full font-semibold ${person.isAdmin ? "bg-berry-900 text-white" : `${TONES[sum % TONES.length]} text-berry-800`} ${size === "sm" ? "h-8 w-8 text-xs" : "h-10 w-10 text-sm"}`}>
      {initials(person.name)}
    </span>
  );
}

export function Name({ person }: { person: Person }) {
  return (
    <span className="inline-flex items-center gap-2 font-semibold text-berry-900">
      <Link href={`/community/people/${person.id}`} className="hover:text-pink-700 hover:underline">{person.name}</Link>
      {person.isAdmin && <span className="text-sm font-medium text-pink-600">Host</span>}
    </span>
  );
}
