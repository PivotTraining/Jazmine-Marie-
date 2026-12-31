"use client";

import { useState } from "react";
import { Check } from "lucide-react";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to subscribe");
      }
      setSuccess(true);
      setEmail("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="mt-4 flex items-center gap-2 text-white text-sm">
        <Check className="h-4 w-4" /> You&apos;re subscribed!
      </div>
    );
  }

  return (
    <form className="mt-4 flex flex-wrap gap-2" onSubmit={handleSubmit}>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Your email"
        required
        className="min-h-12 min-w-0 flex-1 rounded-lg border border-berry-500 bg-transparent px-4 text-white placeholder:text-berry-300 focus:border-white focus:outline-none"
        aria-label="Email address"
      />
      <button
        type="submit"
        disabled={loading}
        className="min-h-12 rounded-lg bg-white px-5 font-semibold text-berry-900 transition-colors hover:bg-berry-200 disabled:opacity-50"
      >
        {loading ? "..." : "Join"}
      </button>
      {error && (
        <p className="w-full text-sm text-rose-400">{error}</p>
      )}
    </form>
  );
}
