import { NextRequest, NextResponse } from "next/server";
import { getCurrentMembership, getCurrentUser } from "@/lib/auth";
import { MEMBERSHIP } from "@/lib/constants";
import { CIRCLE_PRODUCT } from "@/lib/membership";
import { getStripe } from "@/lib/stripe";

/** The join button posts here. One membership, one monthly price. */
export async function POST(request: NextRequest) {
  const origin = new URL(request.url).origin;

  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.redirect(`${origin}/login?redirect=${encodeURIComponent("/overcomeher/join")}`, 303);

    // She already has a membership, so don't start a second subscription.
    if (await getCurrentMembership(user.id)) return NextResponse.redirect(`${origin}/community`, 303);

    const metadata = { product: CIRCLE_PRODUCT, user_id: user.id };
    const session = await getStripe().checkout.sessions.create({
      mode: "subscription",
      customer_email: user.email,
      line_items: [{ price: MEMBERSHIP.stripePriceId, quantity: 1 }],
      allow_promotion_codes: true,
      metadata,
      subscription_data: { trial_period_days: MEMBERSHIP.trialDays, metadata },
      success_url: `${origin}/api/checkout/complete?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/overcomeher/join?checkout=canceled`,
    });

    if (!session.url) throw new Error("Stripe returned no checkout address");
    return NextResponse.redirect(session.url, 303);
  } catch (error) {
    console.error("Checkout creation failed", error);
    return NextResponse.redirect(`${origin}/overcomeher/join?checkout=error`, 303);
  }
}
