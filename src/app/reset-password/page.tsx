"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { getBrowserSupabase } from "@/lib/supabase";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Creating the client reads the code from the emailed link and signs her in
  // for this change. The code is short-lived, so don't wait for the form.
  useEffect(() => {
    try {
      getBrowserSupabase();
    } catch {
      // Shown when she submits.
    }
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) return setMessage("Use at least 8 characters.");
    if (password !== confirm) return setMessage("Passwords do not match.");
    setLoading(true); setMessage("");
    try {
      const { error } = await getBrowserSupabase().auth.updateUser({ password });
      if (error) throw error;
      setMessage("Password updated. You can sign in now.");
      setTimeout(() => router.replace("/login"), 1200);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not update password.");
    } finally { setLoading(false); }
  }

  return <div className="min-h-[75vh] flex items-center justify-center bg-white px-6"><div className="w-full max-w-md py-14"><h1 className="text-4xl leading-[1.05] text-warm-900">Set a new password</h1><p className="mt-3 text-warm-700">Open this page from the secure password-reset link sent to your email.</p>{message && <p className="mt-4 font-medium text-warm-900">{message}</p>}<form onSubmit={submit} className="mt-6 space-y-4"><input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="New password" className="min-h-12 w-full rounded-lg border border-warm-400 px-4 placeholder:text-warm-500"/><input type="password" required minLength={8} value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Confirm new password" className="min-h-12 w-full rounded-lg border border-warm-400 px-4 placeholder:text-warm-500"/><Button type="submit" className="w-full" size="lg" disabled={loading}>{loading ? "Updating..." : "Update Password"}</Button></form></div></div>;
}
