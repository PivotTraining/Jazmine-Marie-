import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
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
        <div className="mx-auto max-w-7xl px-6 pt-14 pb-10 md:pt-24 md:pb-14 lg:px-8">
          <p className="text-base font-medium text-warm-500">OvercomeHER Circle Membership</p>
          <h1 className="mt-3 max-w-4xl text-[2.6rem] leading-[1.03] text-warm-900 md:text-6xl">
            One circle, and there&apos;s a seat for you
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-warm-700">
            Every woman in here has the same membership and the same access. Come as you are, and take your first {MEMBERSHIP.trialDays} days to see how it feels.
          </p>
        </div>
      </section>

      <section className="bg-warm-50 px-6 pb-18 md:pb-28 lg:px-8">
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
        <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <h2 className="text-4xl leading-[1.05] text-warm-900 md:text-5xl">
            The Circle is for you if
          </h2>
          <ul className="divide-y divide-warm-200 border-y border-warm-200">
            {MEMBERSHIP.perfectFor.map((item) => (
              <li key={item} className="flex items-start gap-3 py-4 text-lg text-warm-800">
                <Check className="mt-1 h-5 w-5 flex-shrink-0 text-pink-600" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section variant="warm" size="lg">
        <div className="max-w-3xl">
          <div>
            <h2 className="text-3xl leading-[1.08] text-warm-900 md:text-4xl">Try the Circle for {MEMBERSHIP.trialDays} days before you&apos;re charged</h2>
            <p className="mt-4 text-warm-700">
              Stripe securely collects your payment method when you start. If you cancel before the trial ends, you pay nothing. After the trial, your membership renews at ${MEMBERSHIP.priceMonthly} each month until you cancel.
            </p>
          </div>
          <div className="mt-10 grid gap-8 sm:grid-cols-2 text-warm-800">
            <div className="border-t-2 border-warm-900 pt-4">
              <p className="text-lg font-semibold text-warm-900">Cancel anytime</p>
              <p className="mt-1">There&apos;s no long-term contract. Cancelling stops future renewals.</p>
            </div>
            <div className="border-t-2 border-warm-900 pt-4">
              <p className="text-lg font-semibold text-warm-900">Clear billing</p>
              <p className="mt-1">You&apos;ll see the price again at Stripe checkout before you confirm.</p>
            </div>
          </div>
          <p className="mt-8 text-warm-600">
            Billing and cancellation details are in the <Link href="/membership-terms" className="underline">Membership Terms</Link>.
          </p>
        </div>
      </Section>
    </>
  );
}
