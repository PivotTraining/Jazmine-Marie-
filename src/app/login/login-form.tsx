"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Eye, EyeOff, AlertCircle } from "lucide-react";
import { Wordmark } from "@/components/wordmark";
import { Button } from "@/components/ui/button";
import { safeRedirectPath } from "@/lib/safe-redirect";
import { getBrowserSupabase } from "@/lib/supabase";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = safeRedirectPath(searchParams.get("redirect"));
  const [isSignUp, setIsSignUp] = useState(searchParams.get("mode") === "signup");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(searchParams.get("error") === "auth_failed" ? "We couldn't finish signing you in from that link. If you were confirming your email, try signing in below." : "");
  const [email, setEmail] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setLoading(true); setError("");
    const formData = new FormData(e.currentTarget);
    const submittedEmail = String(formData.get("email") || "");
    const password = String(formData.get("password") || "");
    try {
      if (isSignUp) {
        const name = String(formData.get("name") || "");
        const { data, error: signUpError } = await getBrowserSupabase().auth.signUp({ email: submittedEmail, password, options: { data: { full_name: name }, emailRedirectTo: `${window.location.origin}/api/auth/callback?next=${encodeURIComponent(redirect)}` } });
        if (signUpError) throw signUpError;
        if (data.session) { router.replace(redirect); router.refresh(); return; }
        setIsSignUp(false); setError("Check your email to confirm your account, then return here to sign in.");
      } else {
        const response = await fetch("/api/auth/password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: submittedEmail, password }) });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Sign in failed");
        router.replace(redirect); router.refresh();
      }
    } catch (err) { setError(err instanceof Error ? err.message : "Something went wrong. Please try again."); }
    finally { setLoading(false); }
  }

  async function handleOAuth(provider: "google" | "facebook") {
    setLoading(true); setError("");
    try {
      const { error: oauthError } = await getBrowserSupabase().auth.signInWithOAuth({ provider, options: { redirectTo: `${window.location.origin}/api/auth/callback?next=${encodeURIComponent(redirect)}` } });
      if (oauthError) throw oauthError;
    } catch (err) { setError(err instanceof Error ? err.message : `${provider} sign in failed`); setLoading(false); }
  }

  async function handlePasswordReset() {
    if (!email.trim()) { setError("Enter your email address first, then choose Forgot password."); return; }
    setLoading(true); setError("");
    try {
      const { error: resetError } = await getBrowserSupabase().auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/reset-password` });
      if (resetError) throw resetError;
      setError("Password reset email sent. Check your inbox.");
    } catch (err) { setError(err instanceof Error ? err.message : "Could not send password reset email."); }
    finally { setLoading(false); }
  }

  const inputClass = "min-h-12 w-full rounded-lg border border-warm-400 bg-white px-4 text-warm-900 placeholder:text-warm-500 focus:border-pink-500 focus:outline-none focus:ring-1 focus:ring-pink-500";
  return <div className="min-h-[80vh] flex justify-center bg-white px-6 py-14 md:items-center"><div className="w-full max-w-md"><div className="mb-8"><Wordmark className="text-2xl"/><h1 className="mt-6 text-4xl leading-[1.05] text-warm-900">{isSignUp ? "Join the Circle" : "Welcome Back"}</h1><p className="mt-2 text-warm-700">{isSignUp ? "Create your account, then you'll go to checkout" : "Sign in to your OvercomeHER account"}</p></div><div className="">{error && <div className="mb-6 p-4 rounded-lg bg-rose-50 border border-rose-200 flex items-start gap-3"><AlertCircle className="h-5 w-5 text-rose-500 flex-shrink-0 mt-0.5"/><p className="text-sm text-rose-600">{error}</p></div>}<form onSubmit={handleSubmit} className="space-y-5">{isSignUp && <div><label className="mb-1.5 block font-medium text-warm-900">Full Name</label><div className="relative"><input name="name" required className={inputClass} placeholder="Your full name"/></div></div>}<div><label className="mb-1.5 block font-medium text-warm-900">Email</label><div className="relative"><input name="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} placeholder="you@example.com"/></div></div><div><div className="flex items-center justify-between"><label className="font-medium text-warm-900">Password</label>{!isSignUp && <button type="button" onClick={handlePasswordReset} className="flex min-h-11 items-center text-[0.95rem] text-pink-600 underline underline-offset-2 hover:text-pink-700">Forgot password?</button>}</div><div className="relative"><input name="password" type={showPassword ? "text" : "password"} required minLength={8} className={`${inputClass} pr-12`} placeholder="Min. 8 characters"/><button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-0 top-0 flex h-12 w-12 items-center justify-center text-warm-600" aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff className="h-5 w-5"/> : <Eye className="h-5 w-5"/>}</button></div></div><Button type="submit" size="lg" className="w-full" disabled={loading}>{loading ? "Please wait..." : isSignUp ? "Create Account" : "Sign In"}{!loading && <ArrowRight className="h-5 w-5"/>}</Button></form><div className="my-6 flex items-center gap-4"><div className="h-px flex-1 bg-warm-200"/><span className="text-sm text-warm-500">or continue with</span><div className="h-px flex-1 bg-warm-200"/></div><div className="grid grid-cols-2 gap-3"><button type="button" onClick={() => handleOAuth("google")} disabled={loading} className="min-h-12 rounded-lg border border-warm-400 px-4 font-semibold hover:border-warm-900">Google</button><button type="button" onClick={() => handleOAuth("facebook")} disabled={loading} className="min-h-12 rounded-lg border border-warm-400 px-4 font-semibold hover:border-warm-900">Facebook</button></div></div><p className="mt-6 text-warm-700">{isSignUp ? <>Already have an account? <button onClick={() => { setIsSignUp(false); setError(""); }} className="inline-flex min-h-11 items-center font-semibold text-pink-600 underline underline-offset-2">Sign in</button></> : <>New to OvercomeHER? <button onClick={() => { setIsSignUp(true); setError(""); }} className="inline-flex min-h-11 items-center font-semibold text-pink-600 underline underline-offset-2">Create an account</button></>}</p></div></div>;
}
