import Link from "next/link";
import { NAV_LINKS, SOCIAL_LINKS, SITE_NAME } from "@/lib/constants";
import { NewsletterForm } from "./newsletter-form";

export function Footer() {
  const legal = [
    { label: "Privacy", href: "/privacy" },
    { label: "Terms", href: "/terms" },
    { label: "Membership Terms", href: "/membership-terms" },
    { label: "Wellness Disclaimer", href: "/wellness-disclaimer" },
  ];
  return (
    <footer className="border-t border-berry-700 bg-berry-900 text-berry-200"><div className="mx-auto max-w-7xl px-6 py-16 lg:px-8"><div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12"><div className="lg:col-span-2"><Link href="/" className="text-2xl font-extrabold tracking-[-0.04em] text-white">{SITE_NAME}</Link><p className="mt-4 max-w-md text-berry-300">Practical conversations and experiences for women building self-trust, healthier patterns, emotional clarity, and a more grounded life.</p><div className="mt-4 flex flex-wrap gap-x-6"><a href={SOCIAL_LINKS.instagram} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center underline decoration-berry-500 underline-offset-4 hover:text-white">Instagram</a><a href={SOCIAL_LINKS.facebook} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center underline decoration-berry-500 underline-offset-4 hover:text-white">Facebook</a><a href={SOCIAL_LINKS.youtube} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center underline decoration-berry-500 underline-offset-4 hover:text-white">YouTube</a><a href={SOCIAL_LINKS.tiktok} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center underline decoration-berry-500 underline-offset-4 hover:text-white">TikTok</a></div></div><div><h3 className="text-base text-white">Navigate</h3><ul className="mt-3 lg:mt-4">{NAV_LINKS.map((link) => <li key={link.href}><Link href={link.href} className="flex min-h-11 items-center text-berry-300 hover:text-white lg:min-h-9">{link.label}</Link></li>)}</ul></div><div><h3 className="text-base text-white">Stay Connected</h3><p className="mt-4 text-berry-300">Get updates, reflections, and invitations delivered to your inbox.</p><NewsletterForm /></div></div><div className="mt-12 pt-8 border-t border-berry-700 flex flex-col gap-2 text-sm md:flex-row md:items-center md:justify-between text-berry-400"><span>&copy; {new Date().getFullYear()} {SITE_NAME}. All rights reserved.</span><div className="flex flex-wrap gap-x-5">{legal.map((item) => <Link key={item.href} href={item.href} className="flex min-h-11 items-center hover:text-white">{item.label}</Link>)}</div></div></div></footer>
  );
}
