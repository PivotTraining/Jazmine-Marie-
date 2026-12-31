"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";
import { MoreHorizontal, X } from "lucide-react";
import { hideMember, pinPost, removeItem, reportItem } from "@/app/community/actions";
import type { ActionResult, Person, TargetKind } from "@/lib/community/types";

const REASONS = [
  ["unkind", "It's unkind or attacking someone"],
  ["private", "It shares someone's private story"],
  ["unsafe", "I'm worried about her safety"],
  ["spam", "It's selling something or spam"],
  ["other", "Something else"],
] as const;

type Step = "menu" | "report" | "remove" | "hide" | "done";

/**
 * The three dots on a post, comment or message: edit and take down your own,
 * report or hide someone else's. Admins can also pin and take down anything.
 */
export function ItemMenu({ kind, id, author, mine, isAdmin, pinned, onEdit, onChanged }: {
  kind: TargetKind; id: number; author: Person; mine: boolean; isAdmin: boolean; pinned?: boolean; onEdit?: () => void; onChanged?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [up, setUp] = useState(false);
  const [step, setStep] = useState<Step>("menu");
  const [reason, setReason] = useState<string>("");
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");
  const [pending, start] = useTransition();
  const box = useRef<HTMLDivElement>(null);
  const name = useId();
  const word = kind === "dm" ? "message" : kind;

  useEffect(() => {
    if (!open) return;
    const away = (event: MouseEvent) => !box.current?.contains(event.target as Node) && setOpen(false);
    const key = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("mousedown", away); document.removeEventListener("keydown", key); };
  }, [open]);

  const toggle = () => { setUp((box.current?.getBoundingClientRect().top ?? 0) > window.innerHeight * 0.65); setOpen(!open); setStep("menu"); setMessage(""); setReason(""); setNote(""); };
  const run = (work: () => Promise<ActionResult>, after: "close" | "done") => start(async () => {
    try {
      const result = await work();
      if (!result.ok) return setMessage(result.message ?? "Something went wrong.");
      if (after === "done") { setMessage(result.message ?? "Done."); setStep("done"); }
      else { setOpen(false); onChanged?.(); }
    } catch { setMessage("That didn't go through. Try again."); }
  });

  const item = "block min-h-11 w-full rounded-md px-3 py-2.5 text-left hover:bg-berry-50";
  return (
    <div ref={box} className="relative shrink-0">
      <button type="button" onClick={toggle} aria-expanded={open} aria-label={`More for this ${word}`} className="flex h-11 w-11 lg:h-9 lg:w-9 items-center justify-center rounded-lg text-berry-500 hover:bg-berry-50">
        <MoreHorizontal className="h-5 w-5" />
      </button>
      {open && step !== "menu" && <div aria-hidden onClick={() => setOpen(false)} className="fixed inset-0 z-40 bg-berry-900/50" />}
      {open && (
        <div className={`rounded-lg bg-white text-[0.95rem] shadow-lg ring-1 ring-berry-200 ${step === "menu" ? `absolute right-0 z-30 w-72 p-2 ${up ? "bottom-10" : "top-10"}` : "fixed left-1/2 top-1/2 z-50 max-h-[90dvh] w-[min(26rem,92vw)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto p-4"}`}>
          {step !== "menu" && <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="absolute right-3 top-3 flex h-11 w-11 lg:h-9 lg:w-9 items-center justify-center rounded-lg hover:bg-berry-50"><X className="h-5 w-5" /></button>}
          {step === "menu" && (
            <>
              {mine && onEdit && <button type="button" className={item} onClick={() => { setOpen(false); onEdit(); }}>Edit</button>}
              {isAdmin && kind === "post" && <button type="button" disabled={pending} className={item} onClick={() => run(() => pinPost(id, !pinned), "close")}>{pinned ? "Unpin" : "Pin to the top"}</button>}
              {(mine || (isAdmin && kind !== "dm")) && <button type="button" className={item} onClick={() => setStep("remove")}>Take down</button>}
              {!mine && <button type="button" className={item} onClick={() => setStep("report")}>Report</button>}
              {!mine && !author.isAdmin && <button type="button" className={item} onClick={() => setStep("hide")}>Hide {author.name}</button>}
            </>
          )}
          {step === "remove" && (
            <div className="p-2">
              <p className="font-medium">Take down this {word}?</p>
              {!mine && <p className="mt-1 text-sm text-berry-600">Members stop seeing it. You can put it back from Reports.</p>}
              <button type="button" disabled={pending} onClick={() => run(() => removeItem(kind, id), "close")} className="btn btn-pink btn-small mt-3">{pending ? "Working…" : "Take it down"}</button>
            </div>
          )}
          {step === "hide" && (
            <div className="p-2">
              <p className="font-medium">Hide {author.name}?</p>
              <p className="mt-1 text-sm text-berry-600">You won&apos;t see her posts or messages. She won&apos;t be told, and you can undo it on your profile.</p>
              <button type="button" disabled={pending} onClick={() => run(() => hideMember(author.id, true), "close")} className="btn btn-pink btn-small mt-3">{pending ? "Working…" : "Hide her"}</button>
            </div>
          )}
          {step === "report" && (
            <div className="p-2">
              <fieldset>
                <legend className="mb-1 font-semibold">What&apos;s wrong with it?</legend>
                {REASONS.map(([value, label]) => (
                  <label key={value} className="flex min-h-11 items-center gap-3 py-1">
                    <input type="radio" name={name} value={value} checked={reason === value} onChange={() => setReason(value)} className="h-5 w-5 shrink-0 accent-pink-600" />{label}
                  </label>
                ))}
              </fieldset>
              {reason === "unsafe" && <p className="mt-2 border-l-2 border-pink-600 pl-3 text-sm">If someone is in danger right now, call 911. For a mental health crisis in the US, call or text 988 any time.</p>}
              <textarea value={note} onChange={(event) => setNote(event.target.value)} maxLength={1000} rows={2} aria-label="Anything to add?" placeholder="Anything to add?" className="field mt-2" />
              <button type="button" disabled={pending || !reason} onClick={() => run(() => reportItem(kind, id, reason, note), "done")} className="btn btn-pink btn-small mt-3">{pending ? "Sending…" : "Send report"}</button>
            </div>
          )}
          <p role="status" className={`px-3 text-sm font-medium ${message ? "py-2" : ""} ${step === "done" ? "pr-10 text-base" : ""}`}>{message}</p>
        </div>
      )}
    </div>
  );
}
