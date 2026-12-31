import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isTestCopy } from "@/lib/community/is-test-copy";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Phone size", robots: { index: false, follow: false } };

/** Shows pages of the test copy at a phone's width, side by side. Only on the test copy, like the page above it. */
export default async function PhonePage({ searchParams }: { searchParams: Promise<{ path?: string | string[]; tall?: string }> }) {
  if (!isTestCopy()) notFound();
  const { path = "/", tall } = await searchParams;
  const pages = [path].flat().slice(0, 4).map((one) => (/^\/(?!\/)[^\\]*$/.test(one) ? one : "/"));
  const height = Math.min(Math.max(Number(tall) || 844, 400), 12000);
  return (
    <div className="absolute inset-x-0 top-0 z-[60] flex min-h-full items-start justify-center gap-10 bg-[#d9d6d8] p-6">
      {pages.map((page, index) => (
        <iframe key={index} title={`Phone size: ${page}`} src={page} width={390} height={height} className="shrink-0 border-0 bg-white shadow-lg" />
      ))}
    </div>
  );
}
