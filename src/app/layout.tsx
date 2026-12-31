import type { Metadata } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { SITE_NAME } from "@/lib/constants";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://jazmine-marie.vercel.app";
const siteDescription = "Jazmine Marie is a speaker, facilitator, and founder of OvercomeHER, creating practical experiences for women building self-trust, healthier patterns, emotional clarity, and meaningful growth.";

// One typeface for the whole site and the community. It was drawn for newspapers, so it stays clear at small sizes.
const grotesk = Schibsted_Grotesk({ variable: "--font-grotesk", subsets: ["latin"], style: ["normal", "italic"], display: "swap" });

export const metadata: Metadata = {
  title: { default: `${SITE_NAME} | Speaker, Facilitator, Founder of OvercomeHER`, template: `%s | ${SITE_NAME}` },
  description: siteDescription,
  metadataBase: new URL(siteUrl),
  openGraph: { title: SITE_NAME, description: siteDescription, url: siteUrl, siteName: SITE_NAME, type: "website" },
  twitter: { card: "summary_large_image", title: SITE_NAME, description: siteDescription },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${grotesk.variable} h-full`}>
      <body className="min-h-full flex flex-col antialiased"><Header /><main className="flex-1">{children}</main><Footer /></body>
    </html>
  );
}
