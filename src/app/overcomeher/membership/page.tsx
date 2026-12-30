import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, Heart, ShieldCheck } from "lucide-react";
import { MembershipCard } from "@/components/membership-card";
import { Section } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { MEMBERSHIP } from "@/lib/constants";

export const metadata: Metadata = {
  title: "OvercomeHER Circle Membership",
  description: `One OvercomeHER Circle membership for $${MEMBERSHIP.priceMonthly} a month, with every room, live session and resource included. Your first ${MEMBERSHIP.trialDays} days are free.`,
};

export default function MembershipPage() {
  return (
    <>
      <section className="bg-warm-50">
        <div className="mx-auto max-w-7xl px-6 pt-20 pb-12 md:pt-28 md:pb-16 text-center">
          <p className="text-sm uppercase tracking-[0.25em] text-plum-400 font-medium">OvercomeHER Circle Membership</p>
          <h1 className="mt-4 text-5xl md:text-6xl font-semibold text-warm-900">
            One circle, and there&apos;s a <span className="italic text-blush-400">seat for you</span>
          </h1>
          <p className="mt-6 max-w-2xl mx-auto text-lg text-warm-700">
            Every woman in here has the same membership and the same access. Come as you are, and take your first {MEMBERSHIP.trialDays} days to see how it feels.
          </p>
        </div>
      </section>

      <section className="bg-warm-50 px-6 pb-20 md:pb-28">
        <MembershipCard
          action={
            <Link href="/overcomeher/join" className="block">
              <Button variant="warm" size="lg" className="w-full">
                {MEMBERSHIP.cta} <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
          }
        />
      </section>

      <Section variant="default" size="lg">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-center text-4xl md:text-5xl font-semibold text-warm-900">
            The Circle is for you <span className="italic text-blush-400">if</span>
          </h2>
          <ul className="mt-10 space-y-5">
            {MEMBERSHIP.perfectFor.map((item) => (
              <li key={item} className="flex items-start gap-4 text-lg text-warm-800">
                <Heart className="h-6 w-6 flex-shrink-0 mt-0.5 text-blush-400" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section variant="warm" size="lg">
        <div className="max-w-3xl mx-auto">
          <div className="text-center">
            <ShieldCheck className="h-12 w-12 text-sage-500 mx-auto" />
            <h2 className="mt-4 text-3xl md:text-4xl font-semibold text-warm-900">Try the Circle for {MEMBERSHIP.trialDays} days before you&apos;re charged</h2>
            <p className="mt-4 text-warm-700">
              Stripe securely collects your payment method when you start. If you cancel before the trial ends, you pay nothing. After the trial, your membership renews at ${MEMBERSHIP.priceMonthly} each month until you cancel.
            </p>
          </div>
          <div className="mt-10 grid sm:grid-cols-2 gap-4 text-sm text-warm-800">
            <div className="p-5 rounded-2xl bg-white border border-warm-100">
              <Heart className="h-5 w-5 text-blush-400" />
              <p className="mt-2 font-semibold text-warm-800">Cancel anytime</p>
              <p className="mt-1">There&apos;s no long-term contract. Cancelling stops future renewals.</p>
            </div>
            <div className="p-5 rounded-2xl bg-white border border-warm-100">
              <Check className="h-5 w-5 text-sage-500" />
              <p className="mt-2 font-semibold text-warm-800">Clear billing</p>
              <p className="mt-1">You&apos;ll see the price again at Stripe checkout before you confirm.</p>
            </div>
          </div>
          <p className="mt-8 text-center text-sm text-warm-700">
            Billing and cancellation details are in the <Link href="/membership-terms" className="underline">Membership Terms</Link>.
          </p>
        </div>
      </Section>
    </>
  );
}
