"use client";

import { hideMember } from "@/app/community/actions";
import type { Person } from "@/lib/community/types";
import { ActionButton } from "./forms";

export function HiddenList({ people }: { people: Person[] }) {
  return (
    <ul className="mt-3 divide-y divide-berry-100">
      {people.map((person) => (
        <li key={person.id} className="flex items-center justify-between gap-4 py-3"><span className="font-semibold">{person.name}</span><ActionButton work={() => hideMember(person.id, false)}>Show her again</ActionButton></li>
      ))}
    </ul>
  );
}
