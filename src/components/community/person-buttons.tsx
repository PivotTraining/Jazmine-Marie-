"use client";

import { MessageCircle } from "lucide-react";
import { hideMember, messageMember } from "@/app/community/actions";
import type { Profile } from "@/lib/community/types";
import { ActionButton } from "./forms";

export function PersonButtons({ person }: { person: Profile }) {
  return (
    <div className="mt-5 flex flex-wrap gap-2">
      {!person.hidden && (person.canMessage
        ? <ActionButton work={() => messageMember(person.id)} className="btn btn-pink"><MessageCircle className="h-5 w-5" />Message</ActionButton>
        : <span className="flex min-h-11 items-center font-semibold text-berry-700">She isn&apos;t taking private messages.</span>)}
      {!person.isAdmin && (person.hidden
        ? <ActionButton work={() => hideMember(person.id, false)} className="btn btn-line">Show her posts again</ActionButton>
        : <ActionButton work={() => hideMember(person.id, true)} confirm="Hide her posts and messages from you?" className="btn btn-line">Hide</ActionButton>)}
    </div>
  );
}
