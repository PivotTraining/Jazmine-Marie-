import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { MEMBERSHIP } from "@/lib/constants";

/** The one membership: price and button on the left, what's included on the right. */
export function MembershipCard({ action }: { action: ReactNode }) {
  return (
    <div className="mx-auto max-w-6xl overflow-hidden rounded-lg bg-white border border-warm-200 grid lg:grid-cols-[5fr_6fr]">
      <div className="bg-berry-900 text-white p-7 md:p-10 flex flex-col">
        <h2 className="text-3xl leading-tight md:text-4xl">{MEMBERSHIP.name}</h2>
        <p className="mt-3 text-berry-100">{MEMBERSHIP.tagline}</p>
        <p className="mt-8 text-6xl font-bold tracking-[-0.045em]">
          ${MEMBERSHIP.priceMonthly}
          <span className="text-lg font-normal tracking-normal text-berry-200"> a month</span>
        </p>
        <p className="mt-3 text-pink-300">Your first {MEMBERSHIP.trialDays} days are free. Cancel anytime.</p>
        <p className="mt-6 leading-relaxed text-berry-100">{MEMBERSHIP.description}</p>
        <div className="mt-8 lg:mt-auto lg:pt-10">{action}</div>
      </div>
      <div className="p-7 md:p-10">
        <p className="text-lg font-semibold text-berry-900">Everything is included</p>
        <ul className="mt-3 divide-y divide-warm-200">
          {MEMBERSHIP.features.map((feature) => (
            <li key={feature} className="flex items-start gap-3 py-3 text-warm-800">
              <Check className="h-5 w-5 flex-shrink-0 mt-0.5 text-pink-600" />
              {feature}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
