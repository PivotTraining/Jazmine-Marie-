"use client";

import { useRef, useState, useTransition } from "react";
import type { ActionResult } from "@/lib/community/types";

type FormAction = (state: ActionResult | null, form: FormData) => Promise<ActionResult>;

/**
 * A form that says whether it saved. With clearOnSave it empties itself after,
 * and if something goes wrong her words stay in the boxes.
 */
export function ActionForm({ action, submit, children, clearOnSave = false, className = "", small = false, onSaved }: {
  action: FormAction; submit: string; children: React.ReactNode; clearOnSave?: boolean; className?: string; small?: boolean; onSaved?: () => void;
}) {
  const form = useRef<HTMLFormElement>(null);
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, start] = useTransition();

  // Sent by hand, because React empties a form after its action even when the save failed.
  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setResult(null);
    start(async () => {
      let saved: ActionResult;
      try {
        saved = await action(null, data);
      } catch {
        saved = { ok: false, message: "That didn't go through. Check your connection and try again." };
      }
      setResult(saved);
      if (saved.ok) {
        if (clearOnSave) form.current?.reset();
        onSaved?.();
      }
    });
  };

  return (
    <form ref={form} onSubmit={onSubmit} className={className}>
      {children}
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending} className={`btn btn-pink ${small ? "btn-small" : ""}`}>{pending ? "Saving…" : submit}</button>
        <Result result={result} />
      </div>
    </form>
  );
}

export function Result({ result }: { result: ActionResult | null }) {
  return (
    <p role="status" className={`text-sm font-medium ${result?.ok ? "text-sage-500" : "text-pink-700"}`}>{result?.message ?? ""}</p>
  );
}

/** A button that does one thing. Give it `confirm` and it asks once, in place, before doing it. */
export function ActionButton({ work, children, confirm, className = "btn btn-line btn-small", onDone }: {
  work: () => Promise<ActionResult>; children: React.ReactNode; confirm?: string; className?: string; onDone?: (result: ActionResult) => void;
}) {
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const go = () => {
    setError("");
    start(async () => {
      try {
        const result = await work();
        if (!result.ok) setError(result.message ?? "Something went wrong.");
        setAsking(false);
        onDone?.(result);
      } catch {
        setError("That didn't go through. Try again.");
      }
    });
  };
  if (asking && confirm) {
    return (
      <span className="inline-flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium">{confirm}</span>
        <button type="button" onClick={go} disabled={pending} className="btn btn-pink btn-small">{pending ? "Working…" : "Yes"}</button>
        <button type="button" onClick={() => setAsking(false)} disabled={pending} className="btn btn-line btn-small">No</button>
      </span>
    );
  }
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <button type="button" disabled={pending} onClick={() => (confirm ? setAsking(true) : go())} className={className}>{children}</button>
      {error && <span role="alert" className="text-sm font-medium text-pink-700">{error}</span>}
    </span>
  );
}

export function Field({ label, name, hint, ...input }: { label: string; name: string; hint?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <input name={name} className="field" {...input} />
      {hint && <span className="hint block">{hint}</span>}
    </label>
  );
}

export function Area({ label, name, hint, rows = 4, ...input }: { label: string; name: string; hint?: string } & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <textarea name={name} rows={rows} className="field" {...input} />
      {hint && <span className="hint block">{hint}</span>}
    </label>
  );
}

export function Check({ label, name, defaultChecked }: { label: string; name: string; defaultChecked?: boolean }) {
  return (
    <label className="flex min-h-11 items-center gap-3 font-medium">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="h-5 w-5 shrink-0 accent-pink-600" />
      {label}
    </label>
  );
}
