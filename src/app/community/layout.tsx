import type { Metadata } from "next";
import Link from "next/link";
import { Anton } from "next/font/google";
import { isTestCopy } from "@/lib/community/test-copy";
import "./community.css";

const anton = Anton({ variable: "--font-anton", subsets: ["latin"], weight: "400", display: "swap" });

// Everything in here belongs to one signed-in woman. Never cache it or let it be indexed.
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: { default: "OvercomeHER Circle", template: "%s | OvercomeHER Circle" },
  description: "The OvercomeHER members' community.",
  robots: { index: false, follow: false },
};

export default function CommunityLayout({ children }: { children: React.ReactNode }) {
  const testing = isTestCopy();
  return (
    <div className={`oc ${anton.variable} min-h-dvh bg-[#fff8fc] text-berry-900 ${testing ? "[--oc-height:calc(100dvh-2.25rem)]" : "[--oc-height:100dvh]"}`}>
      {testing && (
        <div className="relative z-50 flex h-9 items-center justify-center gap-3 bg-gold-300 px-4 text-sm font-medium text-berry-900">
          <span className="truncate">Test copy with sample people</span>
          <Link href="/test-door" className="shrink-0 font-bold underline underline-offset-2">Switch person</Link>
        </div>
      )}
      {children}
    </div>
  );
}
