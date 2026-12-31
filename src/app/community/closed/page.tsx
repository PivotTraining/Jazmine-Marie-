import Link from "next/link";
import { redirect } from "next/navigation";
import { MEMBERSHIP } from "@/lib/constants";
import { Wordmark } from "@/components/wordmark";
import { getEntry, signInPath } from "@/lib/community/session";

export const metadata = { title: "Membership" };

export default async function ClosedPage() {
  const { state } = await getEntry();
  if (state === "signed_out") redirect(signInPath("/community"));
  if (state === "ok" || state === "guidelines") redirect("/community");
  return (
    <div className="flex min-h-[var(--oc-height)] items-center bg-berry-900 px-4 py-10">
      <div className="mx-auto w-full max-w-xl">
      <Wordmark onDark className="mb-6 block text-2xl" />
      <div className="rounded-lg bg-white p-7 sm:p-12">
        {state === "unpaid" && (
          <>
            <h1 className="text-[2.1rem] leading-[1.08] sm:text-[2.6rem]">You&apos;re almost in</h1>
            <p className="mt-4 text-lg text-berry-800">You have an account. The rooms open once your membership starts. It&apos;s ${MEMBERSHIP.priceMonthly} a month, and your first {MEMBERSHIP.trialDays} days are free.</p>
            <Link href="/overcomeher/join" className="btn btn-pink mt-7">Start my membership</Link>
          </>
        )}
        {state === "lapsed" && (
          <>
            <h1 className="text-[2.1rem] leading-[1.08] sm:text-[2.6rem]">Your membership stopped</h1>
            <p className="mt-4 text-lg text-berry-800">Either it was cancelled or a payment didn&apos;t go through. Your posts and your profile are still here, and you&apos;ll be back in as soon as it starts again.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <form action="/api/billing-portal" method="post"><button className="btn btn-pink">Fix my payment</button></form>
              <Link href="/overcomeher/join" className="btn btn-line">Join again</Link>
            </div>
          </>
        )}
        {state === "blocked" && (
          <>
            <h1 className="text-[2.1rem] leading-[1.08] sm:text-[2.6rem]">You can&apos;t come in right now</h1>
            <p className="mt-4 text-lg text-berry-800">An admin has closed the community to your account. If you think that&apos;s a mistake, send us a message.</p>
            <Link href="/contact" className="btn btn-pink mt-7">Contact us</Link>
          </>
        )}
        <form action="/api/auth/signout" method="post" className="mt-6"><button className="font-medium text-berry-700 underline underline-offset-2">Sign out</button></form>
      </div>
      </div>
    </div>
  );
}
