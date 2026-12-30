"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Heart, Mail, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { QUIZ_QUESTIONS, HEALING_STYLE_RESULTS, countAnswers, scoreQuiz, type HealingStyle } from "@/lib/quiz-data";

type Stage = "intro" | "quiz" | "tie" | "email";

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

const shuffledQuestions = () => QUIZ_QUESTIONS.map((q) => ({ ...q, options: shuffle(q.options) }));

export function HealingStyleQuiz() {
  const router = useRouter();
  const [stage, setStage] = useState<Stage>("intro");
  const [questions, setQuestions] = useState(QUIZ_QUESTIONS);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<HealingStyle[]>([]);
  const [chosen, setChosen] = useState<HealingStyle | undefined>();
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [emailError, setEmailError] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Move to the top and read out the new screen each time it changes.
  useEffect(() => {
    if (stage === "intro") return;
    window.scrollTo({ top: 0, behavior: "instant" });
    headingRef.current?.focus({ preventScroll: true });
  }, [stage, index]);

  function start() {
    setQuestions(shuffledQuestions());
    setAnswers([]);
    setChosen(undefined);
    setIndex(0);
    setStage("quiz");
  }

  function answer(style: HealingStyle) {
    const next = [...answers.slice(0, index), style];
    setAnswers(next);
    setChosen(undefined);
    if (index < questions.length - 1) setIndex(index + 1);
    else setStage(scoreQuiz(next).kind === "tie" ? "tie" : "email");
  }

  function back() {
    if (stage === "quiz" && index > 0) {
      setIndex(index - 1);
      return;
    }
    if (stage === "email" && chosen) setStage("tie");
    else setStage("quiz");
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const outcome = scoreQuiz(answers, chosen);
    if (outcome.kind !== "result" || loading) return;
    setLoading(true);
    setEmailError(false);

    let saved = false;
    try {
      const response = await fetch("/api/quiz-submission", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: firstName.trim(),
          email: email.trim(),
          result: outcome.primary,
          answers,
          scores: countAnswers(answers),
        }),
      });
      saved = response.ok;
      if (response.status === 400) {
        setEmailError(true);
        setLoading(false);
        return;
      }
    } catch {
      // She answered every question, so she gets her result even if saving fails.
    }

    const query = new URLSearchParams();
    if (outcome.second) query.set("also", outcome.second);
    if (!saved) query.set("saved", "no");
    const suffix = query.toString();
    router.push(`/healing-style-quiz/${outcome.primary}${suffix ? `?${suffix}` : ""}`);
  }

  if (stage === "intro") {
    return (
      <section className="bg-warm-50">
        <div className="mx-auto max-w-3xl px-6 py-16 md:py-24 text-center">
          <p className="text-sm uppercase tracking-[0.2em] text-plum-400 font-medium">The Healing Style Quiz</p>
          <h1 className="mt-4 text-5xl md:text-7xl font-semibold text-warm-900">How Do You <span className="italic text-blush-400">Heal?</span></h1>
          <p className="mt-6 text-lg md:text-xl text-warm-800 leading-relaxed">
            Two women can go through the same thing and need completely different things afterward. One needs to talk. One needs a quiet room. One needs to get outside. Answer 25 questions and I&apos;ll show you the healing path that sounds most like you, with things to try and kinds of support that fit it.
          </p>
          <ul className="mt-10 mx-auto max-w-xl space-y-4 rounded-2xl border border-warm-200 bg-white p-6 text-left text-warm-800">
            <li className="flex gap-3"><Check className="mt-0.5 h-5 w-5 shrink-0 text-sage-500" aria-hidden />25 questions, about 5 minutes</li>
            <li className="flex gap-3"><Check className="mt-0.5 h-5 w-5 shrink-0 text-sage-500" aria-hidden />No wrong answers. If two fit, pick the one you&apos;d reach for first.</li>
            <li className="flex gap-3"><Check className="mt-0.5 h-5 w-5 shrink-0 text-sage-500" aria-hidden />Your main healing path, and often a second one you lean on</li>
            <li className="flex gap-3"><Mail className="mt-0.5 h-5 w-5 shrink-0 text-sage-500" aria-hidden />We&apos;ll ask for your name and email before your result, and add you to the OvercomeHER email list. You can unsubscribe anytime.</li>
          </ul>
          <div className="mt-8"><Button size="lg" onClick={start}>Start the quiz <ArrowRight className="h-5 w-5" aria-hidden /></Button></div>
          <p className="mt-8 mx-auto max-w-xl text-sm text-warm-700 leading-relaxed">
            This quiz is for reflection. It doesn&apos;t diagnose or treat anything. If you&apos;re in crisis, please don&apos;t start here. Call or text <a href="tel:988" className="font-semibold text-pink-700 underline">988</a>, or call <a href="tel:911" className="font-semibold text-pink-700 underline">911</a>{" "}if you&apos;re in danger.
          </p>
        </div>
      </section>
    );
  }

  const backButton = (
    <button type="button" onClick={back} disabled={stage === "quiz" && index === 0} className="-ml-2 flex items-center gap-1 px-2 py-2 text-sm text-warm-700 disabled:opacity-30">
      <ArrowLeft className="h-4 w-4" aria-hidden />Back
    </button>
  );

  if (stage === "quiz") {
    const q = questions[index];
    return (
      <div className="min-h-[80vh] bg-warm-50">
        <div className="mx-auto max-w-2xl px-6 py-6 md:py-10">
          <div className="flex items-center justify-between">
            {backButton}
            <span className="text-sm text-warm-700">Question {index + 1} of {questions.length}</span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-warm-200" aria-hidden>
            <div className="h-full bg-blush-400 transition-all" style={{ width: `${((index + 1) / questions.length) * 100}%` }} />
          </div>
          <h1 ref={headingRef} tabIndex={-1} className="mt-8 md:mt-14 text-center text-3xl md:text-4xl font-semibold text-warm-900 outline-none">{q.question}</h1>
          <div className="mt-8 space-y-3">
            {q.options.map((option) => (
              <button
                key={`${q.id}-${option.style}`}
                type="button"
                onClick={() => answer(option.style)}
                aria-pressed={answers[index] === option.style}
                className={`w-full rounded-2xl border-2 px-5 py-4 text-left text-warm-900 transition hover:border-blush-300 hover:bg-blush-50 ${answers[index] === option.style ? "border-blush-400 bg-blush-50" : "border-warm-200 bg-white"}`}
              >
                {option.text}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (stage === "tie") {
    const outcome = scoreQuiz(answers);
    const tied = outcome.kind === "tie" ? outcome.tied : [];
    return (
      <div className="min-h-[80vh] bg-warm-50">
        <div className="mx-auto max-w-2xl px-6 py-6 md:py-10">
          {backButton}
          <h1 ref={headingRef} tabIndex={-1} className="mt-8 text-center text-3xl md:text-4xl font-semibold text-warm-900 outline-none">You sound like more than one of these. Which one feels most like you lately?</h1>
          <div className="mt-8 space-y-3">
            {tied.map((style) => (
              <button
                key={style}
                type="button"
                onClick={() => { setChosen(style); setStage("email"); }}
                aria-pressed={chosen === style}
                className={`w-full rounded-2xl border-2 px-5 py-4 text-left text-warm-900 transition hover:border-blush-300 hover:bg-blush-50 ${chosen === style ? "border-blush-400 bg-blush-50" : "border-warm-200 bg-white"}`}
              >
                {HEALING_STYLE_RESULTS[style].hook}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const inputClass = "w-full rounded-xl border border-warm-400 bg-white py-3 pl-11 pr-4 text-warm-900";
  return (
    <div className="min-h-[80vh] bg-warm-50">
      <div className="mx-auto max-w-md px-6 py-6 md:py-14">
        {backButton}
        <div className="mt-4 text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-blush-100"><Heart className="h-7 w-7 text-blush-400" aria-hidden /></div>
          <h1 ref={headingRef} tabIndex={-1} className="text-4xl font-semibold text-warm-900 outline-none">Your result is ready</h1>
          <p className="mt-4 text-warm-800">Tell me who you are and I&apos;ll show you your healing path. You&apos;ll also be added to the OvercomeHER email list for reflections, resources and invitations. You can unsubscribe anytime.</p>
        </div>
        <form onSubmit={submit} className="mt-8 space-y-4 text-left">
          {emailError && <p role="alert" className="rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm text-warm-900">Please check your name and email address and try again.</p>}
          <label className="block text-sm font-medium text-warm-800">First name
            <div className="relative mt-1.5"><User className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-warm-600" aria-hidden /><input required autoComplete="given-name" value={firstName} onChange={(e) => setFirstName(e.target.value)} className={inputClass} /></div>
          </label>
          <label className="block text-sm font-medium text-warm-800">Email address
            <div className="relative mt-1.5"><Mail className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-warm-600" aria-hidden /><input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} /></div>
          </label>
          <Button type="submit" size="lg" className="w-full" disabled={loading}>{loading ? "One moment..." : "See my healing path"}<ArrowRight className="h-5 w-5" aria-hidden /></Button>
        </form>
        <p className="mt-4 text-center text-sm text-warm-700">We save your answers with your name and email. See our <Link href="/privacy" className="underline">Privacy Policy</Link>.</p>
      </div>
    </div>
  );
}
