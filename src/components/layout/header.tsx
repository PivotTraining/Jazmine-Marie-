"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

const PRIMARY_LINKS = [
  { label: "About", href: "/about" },
  { label: "Speaking", href: "/speaking" },
  { label: "OvercomeHER", href: "/overcomeher" },
  { label: "Resources", href: "/resources" },
];

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-50 border-b border-cream-200 bg-white">
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-7xl items-center justify-between pl-6 pr-3 lg:h-[4.75rem] lg:px-8">
        <Link href="/" className="flex min-h-11 flex-col justify-center" onClick={() => setMobileOpen(false)}>
          <span className="text-[1.4rem] font-extrabold leading-tight tracking-[-0.04em] text-berry-900">Jazmine Marie</span>
          <span className="hidden text-sm leading-tight text-cream-500 lg:block">Speaker, facilitator, founder of OvercomeHER</span>
        </Link>
        <div className="hidden items-center gap-7 lg:flex">
          {PRIMARY_LINKS.map((link) => (
            <Link key={link.href} href={link.href} aria-current={isActive(link.href) ? "page" : undefined} className={`flex h-[4.75rem] items-center border-b-2 pt-0.5 ${isActive(link.href) ? "border-pink-600 font-semibold text-berry-900" : "border-transparent text-cream-700 hover:text-berry-900"}`}>{link.label}</Link>
          ))}
          <Link href="/login" className="flex min-h-11 items-center text-cream-700 hover:text-berry-900">Sign In</Link>
          <Link href="/healing-style-quiz" className="flex min-h-11 items-center rounded-lg bg-pink-500 px-5 font-semibold text-white hover:bg-pink-600">Take the Quiz</Link>
        </div>
        <button type="button" className="flex h-12 w-12 items-center justify-center lg:hidden" onClick={() => setMobileOpen(!mobileOpen)} aria-expanded={mobileOpen} aria-label={mobileOpen ? "Close menu" : "Open menu"}>
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>
      {mobileOpen && (
        <div className="border-t border-cream-200 bg-white px-6 pb-6 lg:hidden">
          <div className="divide-y divide-cream-200">
            {[...PRIMARY_LINKS, { label: "Contact", href: "/contact" }, { label: "Sign In", href: "/login" }].map((link) => (
              <Link key={link.href} href={link.href} onClick={() => setMobileOpen(false)} aria-current={isActive(link.href) ? "page" : undefined} className={`flex min-h-14 items-center text-lg ${isActive(link.href) ? "font-bold text-pink-600" : "font-medium text-berry-900"}`}>{link.label}</Link>
            ))}
          </div>
          <Link href="/healing-style-quiz" onClick={() => setMobileOpen(false)} className="mt-4 flex min-h-13 items-center justify-center rounded-lg bg-pink-500 px-5 font-semibold text-white">Take the Healing Style Quiz</Link>
        </div>
      )}
    </header>
  );
}
