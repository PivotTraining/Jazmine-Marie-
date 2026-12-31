"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { QUIZ_QUESTIONS, HEALING_STYLE_RESULTS, calculateResult, type HealingStyle } from "@/lib/quiz-data";

type Stage = "intro" | "quiz" | "email" | "result";

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function HealingStyleQuiz() {
  const [stage, setStage] = useState<Stage>("intro");
  const [questions, setQuestions] = useState(() => QUIZ_QUESTIONS.map((q) => ({ ...q, options: shuffle(q.options) })));
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<HealingStyle[]>([]);
  const [result, setResult] = useState<HealingStyle | null>(null);
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function start() {
    setQuestions(QUIZ_QUESTIONS.map((q) => ({ ...q, options: shuffle(q.options) })));
    setAnswers([]); setIndex(0); setResult(null); setError(""); setStage("quiz");
  }

  function answer(style: HealingStyle) {
    const next = [...answers, style];
    setAnswers(next);
    if (index === questions.length - 1) {
      setResult(calculateResult(next));
      setStage("email");
    } else setIndex(index + 1);
  }

  function back() {
    if (index > 0) { setIndex(index - 1); setAnswers(answers.slice(0, -1)); }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!result) return;
    setLoading(true); setError("");
    const scores: Record<string, number> = {};
    answers.forEach((item) => { scores[item] = (scores[item] || 0) + 1; });
    try {
      const response = await fetch("/api/quiz-submission", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ firstName: firstName.trim(), email: email.trim(), result, answers, scores }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save your results");
      setStage("result");
    } catch (err) { setError(err instanceof Error ? err.message : "Something went wrong. Please try again."); }
    finally { setLoading(false); }
  }

  if (stage === "intro") return (
    <section className="bg-warm-50 min-h-[80vh]"><div className="mx-auto max-w-3xl px-6 py-14 md:py-24"><p className="text-base font-medium text-warm-500">A reflective self-discovery tool</p><h1 className="mt-3 text-[2.8rem] leading-[1.03] text-warm-900 md:text-6xl">What&apos;s Your Healing Style?</h1><p className="mt-6 text-lg leading-relaxed text-warm-700 md:text-xl">Explore how you tend to process difficult experiences, stress, and personal growth—and what kinds of support may fit you best.</p><div className="mt-8 max-w-xl"><ul className="divide-y divide-warm-200 border-y border-warm-200 text-warm-800"><li className="flex gap-3 py-3"><Check className="mt-1 h-5 w-5 shrink-0 text-pink-600"/>25 multiple-choice questions</li><li className="flex gap-3 py-3"><Check className="mt-1 h-5 w-5 shrink-0 text-pink-600"/>About 4–6 minutes</li><li className="flex gap-3 py-3"><Check className="mt-1 h-5 w-5 shrink-0 text-pink-600"/>One primary style with practical next steps</li><li className="flex gap-3 py-3"><Check className="mt-1 h-5 w-5 shrink-0 text-pink-600"/>Email is required to unlock your saved result and join the OvercomeHER email list</li></ul></div><p className="mt-5 text-sm text-warm-500">This quiz is for reflection and personal development. It is not a clinical or diagnostic assessment.</p><div className="mt-8"><Button size="lg" onClick={start}>Start the Quiz <ArrowRight className="h-5 w-5"/></Button></div></div></section>
  );

  if (stage === "quiz") {
    const q = questions[index];
    return <div className="min-h-[80vh] bg-white"><div className="mx-auto max-w-2xl px-6 py-6"><div className="flex items-center justify-between"><button onClick={back} disabled={index === 0} className="-ml-1 flex min-h-11 items-center gap-1.5 pr-3 text-warm-700 disabled:invisible"><ArrowLeft className="h-4 w-4"/>Back</button><span className="text-warm-600">Question {index + 1} of {questions.length}</span></div><div className="mt-2 h-1 bg-warm-200 overflow-hidden"><div className="h-full bg-pink-600 transition-all" style={{ width: `${((index + 1) / questions.length) * 100}%` }}/></div><h2 className="mt-10 text-[1.75rem] leading-[1.15] text-warm-900 md:mt-14 md:text-4xl">{q.question}</h2><div className="mt-8 space-y-3">{q.options.map((option, optionIndex) => <button key={`${q.id}-${option.style}-${optionIndex}`} onClick={() => answer(option.style)} className="flex w-full items-start gap-4 rounded-lg border border-warm-300 bg-white p-4 text-left transition-colors hover:border-pink-600 hover:bg-pink-50 md:p-5"><span className="w-4 shrink-0 font-semibold text-pink-600">{String.fromCharCode(65 + optionIndex)}</span>{option.text}</button>)}</div></div></div>;
  }

  if (stage === "email") return (
    <div className="min-h-[80vh] flex justify-center bg-white px-6 py-14 md:items-center"><div className="w-full max-w-md"><h1 className="text-4xl leading-[1.05] text-warm-900">Your result is ready</h1><p className="mt-4 text-warm-700">Enter your name and email to unlock your result. You&apos;ll also receive OvercomeHER reflections, resources, and invitations. You can unsubscribe anytime.</p><form onSubmit={submit} className="mt-8 space-y-4 text-left">{error && <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-600">{error}</div>}<label className="block font-medium text-warm-900">First name<div className="relative mt-1.5"><input required value={firstName} onChange={(e) => setFirstName(e.target.value)} className="min-h-12 w-full rounded-lg border border-warm-400 bg-white px-4 font-normal focus:border-pink-500 focus:outline-none focus:ring-1 focus:ring-pink-500"/></div></label><label className="block font-medium text-warm-900">Email address<div className="relative mt-1.5"><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="min-h-12 w-full rounded-lg border border-warm-400 bg-white px-4 font-normal focus:border-pink-500 focus:outline-none focus:ring-1 focus:ring-pink-500"/></div></label><Button type="submit" size="lg" className="w-full" disabled={loading}>{loading ? "Saving..." : "See My Result"}<ArrowRight className="h-5 w-5"/></Button></form><p className="mt-4 text-sm text-warm-500">Your responses are used to calculate and save your result. See our <Link href="/privacy" className="underline">Privacy Policy</Link>.</p></div></div>
  );

  if (!result) return null;
  const details = HEALING_STYLE_RESULTS[result];
  return (
    <section className="bg-warm-50"><div className="mx-auto max-w-4xl px-6 py-14 md:py-20"><div><p className="text-base font-medium text-warm-500">Your Healing Style</p><h1 className="mt-3 text-[2.6rem] leading-[1.03] text-warm-900 md:text-6xl">{details.title}</h1><p className="mt-5 text-xl text-warm-700">{details.identityHook}</p></div><div className="mt-12 grid gap-10 md:grid-cols-2"><div className="border-t-2 border-warm-900 pt-5"><h2 className="text-2xl text-warm-900">What this may mean for you</h2><div className="mt-4 space-y-3 text-warm-700">{details.whatThisMeans.map((item) => <p key={item}>{item}</p>)}</div></div><div className="border-t-2 border-warm-900 pt-5"><h2 className="text-2xl text-warm-900">What tends to help</h2><ul className="mt-4 space-y-3 text-warm-700">{details.whatActuallyHelps.map((item) => <li key={item} className="flex gap-3"><Check className="mt-1.5 h-4 w-4 shrink-0 text-pink-600"/>{item}</li>)}</ul></div><div className="border-t-2 border-warm-900 pt-5"><h2 className="text-2xl text-warm-900">Strengths</h2><ul className="mt-4 space-y-2 text-warm-700">{details.strengths.map((item) => <li key={item} className="flex gap-3"><Check className="mt-1.5 h-4 w-4 shrink-0 text-pink-600"/>{item}</li>)}</ul></div><div className="border-t-2 border-warm-900 pt-5"><h2 className="text-2xl text-warm-900">Growth edge</h2><div className="mt-4 space-y-3 text-warm-700">{details.growthEdge.map((item) => <p key={item}>{item}</p>)}</div></div></div><div className="mt-14 rounded-lg bg-warm-900 p-7 text-white md:p-12"><h2 className="text-3xl leading-[1.08] md:text-4xl">{details.ctaHeading}</h2><p className="mt-4 max-w-2xl text-warm-200">{details.ctaBody}</p><Link href="/overcomeher/membership" className="inline-block mt-7"><Button variant="warm" size="lg">{details.ctaButton} <ArrowRight className="h-5 w-5"/></Button></Link><p className="mt-4 text-sm text-warm-300">{details.ctaSupportingLine}</p></div><p className="mt-8 text-sm text-warm-500">This result is a reflective personal-development tool, not a diagnosis or treatment recommendation.</p></div></section>
  );
}
