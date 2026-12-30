import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { MEMBERSHIP } from "@/lib/constants";

/** The one membership: price and button on the left, what's included on the right. */
export function MembershipCard({ action }: { action: ReactNode }) {
  return (
    <div className="mx-auto max-w-5xl overflow-hidden rounded-3xl bg-white border border-warm-200 shadow-sm grid lg:grid-cols-[5fr_6fr]">
      <div className="bg-berry-800 text-white p-8 md:p-10 flex flex-col">
        <h2 className="text-3xl md:text-4xl font-semibold">{MEMBERSHIP.name}</h2>
        <p className="mt-3 text-berry-100">{MEMBERSHIP.tagline}</p>
        <p className="mt-8 text-5xl md:text-6xl font-bold">
          ${MEMBERSHIP.priceMonthly}
          <span className="text-lg font-normal text-berry-100"> a month</span>
        </p>
        <p className="mt-2 text-sm text-blush-300">Your first {MEMBERSHIP.trialDays} days are free. Cancel anytime.</p>
        <p className="mt-6 leading-relaxed text-berry-100">{MEMBERSHIP.description}</p>
        <div className="mt-8 lg:mt-auto lg:pt-10">{action}</div>
      </div>
      <div className="p-8 md:p-10">
        <p className="font-semibold text-berry-800">Everything is included</p>
        <ul className="mt-5 space-y-3">
          {MEMBERSHIP.features.map((feature) => (
            <li key={feature} className="flex items-start gap-3 text-warm-800">
              <Check className="h-5 w-5 flex-shrink-0 mt-0.5 text-sage-500" />
              {feature}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
