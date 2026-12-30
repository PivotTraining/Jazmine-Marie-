import type Stripe from "stripe";
import { getServerSupabase } from "./supabase";

/**
 * Marks a Stripe checkout as a Circle membership. The Stripe account is shared
 * with Pivot's other products, so anything without this mark isn't ours.
 */
export const CIRCLE_PRODUCT = "overcomeher-circle";

type MembershipStatus = "active" | "trialing" | "past_due" | "canceled";

export function membershipStatus(status: Stripe.Subscription.Status): MembershipStatus {
  if (status === "active") return "active";
  if (status === "trialing") return "trialing";
  if (status === "canceled" || status === "unpaid" || status === "incomplete_expired") return "canceled";
  return "past_due";
}

/** Stripe keeps the billing period on the subscription's items, not on the subscription. */
export function periodEnd(subscription: Stripe.Subscription): string | null {
  const value = subscription.items.data[0]?.current_period_end;
  return typeof value === "number" ? new Date(value * 1000).toISOString() : null;
}

/** One row per member, so a repeat of the same event just writes the same row again. */
export async function saveMembership(userId: string, subscription: Stripe.Subscription) {
  const { error } = await getServerSupabase().from("memberships").upsert(
    {
      user_id: userId,
      stripe_subscription_id: subscription.id,
      status: membershipStatus(subscription.status),
      current_period_end: periodEnd(subscription),
    },
    { onConflict: "user_id" }
  );
  if (error) throw error;
}
