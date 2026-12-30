import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isTestCopy, TEST_PEOPLE } from "@/lib/community/test-copy";
import { comeInAs, pretendStripeSays } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Test copy", robots: { index: false, follow: false } };

/** Only exists on the test copy. Lets you walk in as different people without making accounts. */
export default async function TestDoor({ searchParams }: { searchParams: Promise<{ redirect?: string }> }) {
  if (!isTestCopy()) notFound();
  const sentHere = Boolean((await searchParams).redirect);
  return (
    <div className="mx-auto max-w-3xl px-6 py-14 text-berry-900">
      <h1 className="text-5xl font-semibold">Pick who to walk in as</h1>
      <p className="mt-4 text-lg">This page is only on the test copy. Every person and post inside is made up, nothing here is saved for good, and it starts over now and then.</p>
      {sentHere && <p className="mt-4 rounded-2xl bg-gold-200 p-4 font-semibold">You aren&apos;t signed in, so the community sent you out. On the real site this is <Link href="/login" className="underline">the sign-in page</Link>.</p>}
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {Object.entries(TEST_PEOPLE).map(([key, person]) => (
          <li key={key}>
            <form action={comeInAs} className="h-full"><input type="hidden" name="person" value={key} />
              <button className="flex h-full w-full cursor-pointer flex-col rounded-3xl bg-white p-6 text-left ring-1 ring-berry-100 hover:ring-2 hover:ring-pink-500"><span className="text-lg font-bold text-pink-700">{person.label}</span><span className="mt-1">{person.note}</span></button></form>
          </li>
        ))}
      </ul>
      <form action={comeInAs} className="mt-4"><button className="cursor-pointer font-bold text-pink-700 underline underline-offset-2">Or sign out and try the front door</button></form>
      <section className="mt-12 rounded-3xl bg-white p-6 ring-1 ring-berry-100">
        <h2 className="text-3xl font-semibold">Try a payment change</h2>
        <p className="mt-2">Stripe isn&apos;t connected here, so these stand in for the messages it sends. Each one changes the paying member&apos;s status and takes you in as her.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          {([["canceled", "She cancels"], ["past_due", "Her card fails"], ["active", "She pays again"]] as const).map(([status, label]) => (
            <form key={status} action={pretendStripeSays}><input type="hidden" name="status" value={status} /><button className="cursor-pointer rounded-full bg-pink-600 px-5 py-3 font-bold text-white hover:bg-pink-700">{label}</button></form>
          ))}
        </div>
      </section>
    </div>
  );
}
