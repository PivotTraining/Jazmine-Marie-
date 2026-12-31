import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Section } from "@/components/ui/section";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Resources",
  description: "Practical tools from Jazmine Marie for self-trust, reflection, emotional wellness, and personal growth.",
};

export default function ResourcesPage() {
  return (
    <>
      <section className="bg-warm-50"><div className="mx-auto max-w-7xl px-6 py-14 md:py-24 lg:px-8"><p className="text-base font-medium text-warm-500">Resources</p><h1 className="mt-3 max-w-3xl text-[2.6rem] leading-[1.03] md:text-6xl text-warm-900">Start with something useful</h1><p className="mt-6 max-w-2xl text-lg text-warm-700">No placeholder downloads. No dead-end articles. Begin with the Healing Style Quiz, then use your result to choose the support that fits you.</p></div></section>
      <Section variant="default" size="lg"><div className="grid gap-12 md:grid-cols-2"><div className="border-t-2 border-warm-900 pt-6"><h2 className="text-2xl md:text-3xl text-warm-900">Healing Style Quiz</h2><p className="mt-3 text-warm-700">A reflective, non-diagnostic self-discovery tool that helps you identify how you tend to process difficult experiences and personal growth.</p><Link href="/healing-style-quiz" className="inline-block mt-6"><Button variant="primary">Take the quiz <ArrowRight className="h-4 w-4"/></Button></Link></div><div className="border-t-2 border-warm-900 pt-6"><h2 className="text-2xl md:text-3xl text-warm-900">Member Resource Library</h2><p className="mt-3 text-warm-700">Guided prompts, conversations, replays, and deeper tools live inside OvercomeHER Circle, and every member can use all of them.</p><Link href="/overcomeher/membership" className="inline-flex items-center gap-2 mt-6 min-h-11 font-semibold text-pink-600 underline underline-offset-4">Explore membership <ArrowRight className="h-4 w-4"/></Link></div></div></Section>
    </>
  );
}
