import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isTestCopy } from "@/lib/community/is-test-copy";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Phone size", robots: { index: false, follow: false } };

// Shows any page of the test copy at a phone's width. Only on the test copy, like the page above it.
export default async function PhonePage({ searchParams }: { searchParams: Promise<{ path?: string; tall?: string }> }) {
  if (!isTestCopy()) notFound();
  const { path = "/", tall } = await searchParams;
  const page = /^\/(?!\/)[^\\]*$/.test(path) ? path : "/";
  const height = Math.min(Math.max(Number(tall) || 844, 400), 9000);
  return (
    <div className="absolute inset-0 z-[60] bg-white">
      <iframe title="Phone size" src={page} width={390} height={height} className="block border-0" />
    </div>
  );
}
