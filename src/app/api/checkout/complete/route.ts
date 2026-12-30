import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { CIRCLE_PRODUCT, saveMembership } from "@/lib/membership";
import { getStripe } from "@/lib/stripe";

/**
 * Stripe sends her here after checkout. The webhook records the membership
 * too, but it can arrive a few seconds late, and a woman who just joined
 * shouldn't be sent back to the join page.
 */
export async function GET(request: NextRequest) {
  const { origin, searchParams } = new URL(request.url);
  const sessionId = searchParams.get("session_id");

  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.redirect(`${origin}/login?redirect=/community`, 303);

    if (sessionId) {
      const session = await getStripe().checkout.sessions.retrieve(sessionId, { expand: ["subscription"] });
      const { metadata, subscription } = session;
      const isHers = metadata?.product === CIRCLE_PRODUCT && metadata.user_id === user.id;
      if (isHers && session.status === "complete" && subscription && typeof subscription !== "string") {
        await saveMembership(user.id, subscription);
      }
    }
  } catch (error) {
    // The webhook still records it.
    console.error("Could not record the membership after checkout", error);
  }

  return NextResponse.redirect(`${origin}/community`, 303);
}
