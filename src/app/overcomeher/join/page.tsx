import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Lock } from "lucide-react";
import { MembershipCard } from "@/components/membership-card";
import { Section } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { getCurrentMembership, getCurrentUser } from "@/lib/auth";
import { MEMBERSHIP } from "@/lib/constants";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Join OvercomeHER Circle",
  description: `Join OvercomeHER Circle for $${MEMBERSHIP.priceMonthly} a month and start with a ${MEMBERSHIP.trialDays}-day free trial.`,
};

const notices: Record<string, string> = {
  canceled: "You left checkout before finishing, so nothing was charged. Your seat is still here when you're ready.",
  error: "Checkout didn't open, and nothing was charged. Please try again in a minute, or message us from the contact page.",
};

export default async function JoinPage({ searchParams }: { searchParams: Promise<{ checkout?: string }> }) {
  const user = await getCurrentUser();
  if (user && (await getCurrentMembership(user.id))) redirect("/community");

  const { checkout } = await searchParams;
  const notice = checkout ? notices[checkout] : undefined;

  return (
    <Section variant="warm" size="lg">
      <div className="max-w-2xl mx-auto text-center">
        <h1 className="text-4xl md:text-5xl font-semibold text-warm-900">
          Take your seat in <span className="italic text-blush-400">the circle</span>
        </h1>
        <p className="mt-4 text-lg text-warm-700">
          {user
            ? `You're signed in as ${user.email}. Next is checkout, where Stripe collects your card. You won't be charged for the first ${MEMBERSHIP.trialDays} days.`
            : "First create your account or sign in, so we know whose seat it is. Then you'll go to checkout."}
        </p>
        {notice && (
          <p role="status" className="mt-6 p-4 rounded-xl bg-white border border-blush-200 text-warm-700">{notice}</p>
        )}
      </div>

      <div className="mt-12">
        <MembershipCard
          action={
            user ? (
              <form action="/api/checkout" method="post">
                <Button type="submit" variant="warm" size="lg" className="w-full">
                  Start my free trial <ArrowRight className="h-5 w-5" />
                </Button>
              </form>
            ) : (
              <Link href={`/login?mode=signup&redirect=${encodeURIComponent("/overcomeher/join")}`} className="block">
                <Button variant="warm" size="lg" className="w-full">
                  Create my account <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
            )
          }
        />
      </div>

      <div className="mt-8 text-center text-sm text-warm-700 space-y-2">
        {!user && (
          <p>
            Already have an account? <Link href={`/login?redirect=${encodeURIComponent("/overcomeher/join")}`} className="underline">Sign in</Link>
          </p>
        )}
        <p>
          <Lock className="inline h-4 w-4 mr-1 -mt-0.5" />
          Checkout is handled by Stripe. By joining you agree to the <Link href="/membership-terms" className="underline">Membership Terms</Link>.
        </p>
      </div>
    </Section>
  );
}
