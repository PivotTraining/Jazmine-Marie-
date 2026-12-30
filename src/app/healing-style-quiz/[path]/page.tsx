import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, BookOpen, Check, ExternalLink, Footprints, Leaf, Lightbulb, MessageCircle, Palette, Users, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HEALING_STYLE_RESULTS, isHealingStyle, type HealingStyle } from "@/lib/quiz-data";
import { CareNote } from "../care-note";

const ICONS: Record<HealingStyle, LucideIcon> = {
  verbal: MessageCircle,
  reflective: BookOpen,
  embodied: Footprints,
  creative: Palette,
  communal: Users,
  intellectual: Lightbulb,
  nature: Leaf,
};

type Props = {
  params: Promise<{ path: string }>;
  searchParams: Promise<{ also?: string | string[]; saved?: string | string[] }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { path } = await params;
  if (!isHealingStyle(path)) return {};
  const result = HEALING_STYLE_RESULTS[path];
  // Results are reached by taking the quiz, so keep them out of search.
  return { title: `${result.title}: Your Healing Path`, description: result.hook, robots: { index: false, follow: false } };
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="mt-5 space-y-3">
      {items.map((item) => (
        <li key={item} className="flex gap-3 text-warm-800"><Check className="mt-1 h-4 w-4 shrink-0 text-sage-500" aria-hidden /><span>{item}</span></li>
      ))}
    </ul>
  );
}

export default async function HealingPathPage({ params, searchParams }: Props) {
  const { path } = await params;
  const { also, saved } = await searchParams;
  if (!isHealingStyle(path)) notFound();

  const result = HEALING_STYLE_RESULTS[path];
  const second = isHealingStyle(also) && also !== path ? HEALING_STYLE_RESULTS[also] : null;
  const Icon = ICONS[path];

  return (
    <article className="bg-warm-50 leading-relaxed">
      <header className="bg-gradient-to-br from-berry-800 via-berry-900 to-berry-800">
        <div className="mx-auto max-w-3xl px-6 py-16 md:py-24 text-center">
          <Icon className="mx-auto h-10 w-10 text-pink-300" aria-hidden />
          <p className="mt-5 text-sm uppercase tracking-[0.2em] text-pink-200 font-medium">Your healing path</p>
          <h1 className="mt-3 text-4xl md:text-6xl font-semibold text-white">{result.title}</h1>
          <p className="mt-5 text-xl md:text-2xl text-berry-100">{result.hook}</p>
          <a href="#more-help" className="mt-8 inline-block py-2 text-sm text-pink-200 underline underline-offset-4">Need to talk to someone tonight? Start here.</a>
        </div>
      </header>

      <div className="mx-auto max-w-3xl space-y-14 md:space-y-20 px-6 py-14 md:py-20">
        {saved === "no" && (
          <p role="status" className="rounded-2xl border border-gold-300 bg-gold-50 p-5 text-warm-900">We couldn&apos;t save your result this time, so bookmark this page if you want to come back to it.</p>
        )}

        <section>
          <div className="space-y-4 text-lg text-warm-900">{result.intro.map((p) => <p key={p}>{p}</p>)}</div>
          <h2 className="mt-10 text-3xl font-semibold text-berry-800">Why you may heal this way</h2>
          <p className="mt-4 text-warm-800">{result.why}</p>
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-warm-200 bg-white p-7">
            <h2 className="text-2xl font-semibold text-berry-800">You may recognize this</h2>
            <BulletList items={result.signs} />
          </div>
          <div className="rounded-3xl border border-warm-200 bg-white p-7">
            <h2 className="text-2xl font-semibold text-berry-800">What you&apos;re good at</h2>
            <BulletList items={result.strengths} />
          </div>
          <div className="rounded-3xl border border-warm-200 bg-white p-7">
            <h2 className="text-2xl font-semibold text-berry-800">What tends to help</h2>
            <BulletList items={result.helps} />
          </div>
          <div className="rounded-3xl border border-pink-200 bg-pink-50 p-7">
            <h2 className="text-2xl font-semibold text-berry-800">What may get in your way</h2>
            <div className="mt-5 space-y-3 text-warm-800">{result.getsInTheWay.map((p) => <p key={p}>{p}</p>)}</div>
          </div>
        </section>

        <section>
          <h2 className="text-3xl md:text-4xl font-semibold text-berry-800">Things to try</h2>
          <p className="mt-3 text-warm-800">Pick one. You don&apos;t have to do them all.</p>
          <ol className="mt-6 divide-y divide-warm-200 border-y border-warm-200">
            {result.tryThis.map((item) => (
              <li key={item.when} className="grid gap-1 py-6 md:grid-cols-[9rem_1fr] md:gap-6">
                <p className="pt-1 text-sm font-semibold uppercase tracking-wider text-pink-700">{item.when}</p>
                <div><h3 className="text-2xl font-semibold text-warm-900">{item.title}</h3><p className="mt-2 text-warm-800">{item.body}</p></div>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <h2 className="text-3xl md:text-4xl font-semibold text-berry-800">Support that fits you</h2>
          <p className="mt-3 text-warm-800">These are kinds of help to look into. We don&apos;t run the outside groups, so ask your own questions before you join or book.</p>
          <ul className="mt-6 grid gap-6 md:grid-cols-2">
            {result.avenues.map((avenue) => (
              <li key={avenue.title} className="rounded-3xl border border-warm-200 bg-white p-7">
                <h3 className="text-2xl font-semibold text-warm-900">{avenue.title}</h3>
                <p className="mt-2 text-warm-800">{avenue.body}</p>
                {avenue.link && (
                  <a href={avenue.link.href} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block py-1 font-medium text-pink-700 underline underline-offset-4">
                    {avenue.link.label} <ExternalLink className="inline h-4 w-4" aria-hidden /><span className="sr-only">(opens in a new tab)</span>
                  </a>
                )}
              </li>
            ))}
          </ul>
          <div className="mt-6 rounded-3xl bg-warm-100 p-7">
            <h3 className="text-xl font-semibold text-berry-800">What to tell a counselor or a friend</h3>
            <p className="mt-2 text-lg text-warm-900">&ldquo;{result.sayThis}&rdquo;</p>
          </div>
        </section>

        <section className="text-center">
          <blockquote className="mx-auto max-w-2xl font-[family-name:var(--font-sans)] text-2xl md:text-3xl text-berry-800">&ldquo;{result.verse.text}&rdquo;</blockquote>
          <p className="mt-3 text-sm text-warm-700">{result.verse.reference}, World English Bible</p>
          {result.verse.note && <p className="mx-auto mt-3 max-w-xl text-warm-800">{result.verse.note}</p>}
          <p className="mx-auto mt-6 max-w-xl text-lg text-warm-900">{result.prayer}</p>
        </section>

        {second && (
          <section className="rounded-3xl border border-warm-200 bg-white p-7 md:p-10">
            <h2 className="text-2xl md:text-3xl font-semibold text-berry-800">You also lean toward {second.title}</h2>
            <p className="mt-3 text-warm-800">{second.asSecond}</p>
            <Link href={`/healing-style-quiz/${second.id}?also=${result.id}`} className="mt-4 inline-block py-1 font-medium text-pink-700 underline underline-offset-4">Read about {second.title}</Link>
          </section>
        )}

        <section className="rounded-3xl bg-berry-800 p-8 md:p-12 text-center">
          <h2 className="text-3xl md:text-4xl font-semibold text-white">{result.ctaHeading}</h2>
          <p className="mx-auto mt-4 max-w-xl text-berry-100">{result.ctaBody}</p>
          <Link href="/overcomeher/membership" className="mt-7 inline-block"><Button size="lg">See OvercomeHER <ArrowRight className="h-5 w-5" aria-hidden /></Button></Link>
        </section>

        <CareNote />

        <p className="text-center text-sm text-warm-700">
          This result is for reflection. It isn&apos;t a diagnosis or a treatment plan, and it can change as you do. <Link href="/healing-style-quiz" className="underline">Take the quiz again</Link>
        </p>
      </div>
    </article>
  );
}
