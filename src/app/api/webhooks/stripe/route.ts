import { NextRequest, NextResponse } from "next/server";
import type Stripe from "stripe";
import { CIRCLE_PRODUCT, membershipStatus, periodEnd, saveMembership } from "@/lib/membership";
import { getStripe } from "@/lib/stripe";
import { getServerSupabase } from "@/lib/supabase";

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET ?? "";

export async function POST(request: NextRequest) {
  if (!webhookSecret) return NextResponse.json({ error: "Webhook is not configured" }, { status: 503 });
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({ error: "No signature" }, { status: 400 });

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(body, signature, webhookSecret);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid signature";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object;

      // This Stripe account also sells Pivot's other products. Answer "received"
      // for those, or Stripe keeps retrying and then switches the webhook off.
      if (session.metadata?.product !== CIRCLE_PRODUCT) return NextResponse.json({ received: true, ignored: true });

      const userId = session.metadata.user_id;
      const subscriptionId = typeof session.subscription === "string" ? session.subscription : session.subscription?.id;
      if (!userId || !subscriptionId) throw new Error("Checkout session is missing membership metadata");
      await saveMembership(userId, await getStripe().subscriptions.retrieve(subscriptionId));
    }

    if (event.type === "customer.subscription.updated" || event.type === "customer.subscription.deleted") {
      const subscription = event.data.object;
      const { error } = await getServerSupabase().from("memberships").update({
        status: event.type === "customer.subscription.deleted" ? "canceled" : membershipStatus(subscription.status),
        current_period_end: periodEnd(subscription),
      }).eq("stripe_subscription_id", subscription.id);
      if (error) throw error;
    }
  } catch (error) {
    console.error("Stripe webhook processing failed", { eventId: event.id, type: event.type, error });
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
