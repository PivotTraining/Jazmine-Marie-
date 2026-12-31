"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { blockMember, cancelEvent, deleteItem, keepReported, removeItem, restoreItem, setAdmin, unblockMember } from "@/app/community/actions";
import type { TargetKind } from "@/lib/community/types";
import { ActionButton } from "./forms";

export function DeleteButton({ kind, id, question, goTo }: { kind: "topic" | "part" | "resource"; id: number; question: string; goTo?: string }) {
  const router = useRouter();
  return <ActionButton work={() => deleteItem(kind, id)} confirm={question} onDone={(result) => result.ok && goTo && router.push(goTo)}>Delete</ActionButton>;
}

export function CancelCallButton({ id, cancelled }: { id: number; cancelled: boolean }) {
  return cancelled
    ? <ActionButton work={() => cancelEvent(id, false)}>Put it back on</ActionButton>
    : <ActionButton work={() => cancelEvent(id, true)} confirm="Members will see it as cancelled. Cancel it?">Cancel this call</ActionButton>;
}

export function ReportButtons({ reportId, kind, targetId }: { reportId: number; kind: TargetKind; targetId: number }) {
  return (
    <div className="flex flex-wrap gap-2">
      <ActionButton work={() => removeItem(kind, targetId)} className="btn btn-pink btn-small">Take it down</ActionButton>
      <ActionButton work={() => keepReported(reportId)}>Leave it up</ActionButton>
    </div>
  );
}

export function RestoreButton({ kind, id }: { kind: TargetKind; id: number }) {
  return <ActionButton work={() => restoreItem(kind, id)}>Put it back</ActionButton>;
}

export function BlockBox({ id, name }: { id: string; name: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [removeAll, setRemoveAll] = useState(false);
  if (!open) return <button type="button" onClick={() => setOpen(true)} className="btn btn-line btn-small">Block</button>;
  return (
    <div className="w-full rounded-lg bg-berry-50 p-4">
      <p className="font-semibold">Block {name}?</p>
      <p className="mt-1 text-sm text-berry-700">She won&apos;t be able to open the community. This doesn&apos;t stop her payments, so cancel her subscription in Stripe too.</p>
      <label className="mt-3 block"><span className="label">Why (only admins see this)</span><input value={reason} onChange={(event) => setReason(event.target.value)} maxLength={500} className="field" /></label>
      <label className="mt-2 flex min-h-11 items-center gap-3 font-medium"><input type="checkbox" checked={removeAll} onChange={(event) => setRemoveAll(event.target.checked)} className="h-5 w-5 shrink-0 accent-pink-600" />Take down everything she posted too</label>
      <div className="mt-3 flex flex-wrap gap-2">
        <ActionButton work={() => blockMember(id, reason, removeAll)} className="btn btn-pink btn-small" onDone={(result) => result.ok && setOpen(false)}>Block her</ActionButton>
        <button type="button" onClick={() => setOpen(false)} className="btn btn-line btn-small">Never mind</button>
      </div>
    </div>
  );
}

export function UnblockButton({ id }: { id: string }) {
  return <ActionButton work={() => unblockMember(id)}>Let her back in</ActionButton>;
}

export function AdminToggle({ id, name, isAdmin }: { id: string; name: string; isAdmin: boolean }) {
  return isAdmin
    ? <ActionButton work={() => setAdmin(id, false)} confirm={`Take admin away from ${name}?`}>Remove as admin</ActionButton>
    : <ActionButton work={() => setAdmin(id, true)} confirm={`${name} could block members and change everything here. Make her an admin?`}>Make admin</ActionButton>;
}
