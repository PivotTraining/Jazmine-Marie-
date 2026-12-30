import type { Metadata } from "next";
import Link from "next/link";
import { Heart, BookOpen, MessageCircle, Calendar, Users, Play, Sparkles, ArrowRight, Megaphone, BookMarked, HandHeart, CreditCard } from "lucide-react";
import { Section } from "@/components/ui/section";
import { requireMember } from "@/lib/auth";
import { getRooms, getUpcomingEvents } from "@/lib/community-data";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Community Dashboard — OvercomeHER Circle", description: "Your OvercomeHER Circle community dashboard." };

const iconMap: Record<string, React.ElementType> = { Heart, Sparkles, HandHeart, BookOpen, MessageCircle, BookMarked, Play, Users, Megaphone, Calendar };

export default async function CommunityDashboard() {
  const { user, membership } = await requireMember("/community");
  const [rooms, events] = await Promise.all([getRooms(), getUpcomingEvents()]);
  const firstName = user.fullName?.split(" ")[0];

  return <>
    <section className="bg-gradient-to-r from-warm-800 via-warm-900 to-warm-800"><div className="mx-auto max-w-7xl px-6 py-12 lg:px-8"><div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5"><div><p className="text-blush-300 text-sm">{firstName ? `Welcome back, ${firstName}` : "Welcome back to"}</p><h1 className="text-3xl md:text-4xl font-semibold text-white">OvercomeHER Circle</h1><p className="mt-1 text-warm-300">{membership.status === "trialing" ? "Free trial" : "Active membership"}</p></div><div className="flex flex-wrap gap-3"><form action="/api/billing-portal" method="post"><button type="submit" className="px-5 py-2.5 rounded-full bg-warm-700 text-warm-100 hover:bg-warm-600 transition-colors text-sm font-medium flex items-center gap-2"><CreditCard className="h-4 w-4"/>Manage Billing</button></form><Link href="/community/profile" className="px-5 py-2.5 rounded-full bg-warm-700 text-warm-100 hover:bg-warm-600 transition-colors text-sm font-medium">My Profile</Link><Link href="/community/events" className="px-5 py-2.5 rounded-full bg-blush-400 text-white hover:bg-blush-500 transition-colors text-sm font-medium flex items-center gap-2"><Calendar className="h-4 w-4"/>Events</Link></div></div></div></section>

    <Section variant="warm" size="sm"><div className="grid grid-cols-2 gap-4">{[
      { label: "Rooms Open to You", value: String(rooms.length), icon: MessageCircle },
      { label: "Upcoming Events", value: String(events.length), icon: Calendar },
    ].map((stat) => <div key={stat.label} className="p-4 rounded-xl bg-white border border-warm-100 flex items-center gap-3"><div className="w-10 h-10 rounded-lg bg-plum-50 flex items-center justify-center"><stat.icon className="h-5 w-5 text-plum-400"/></div><div className="min-w-0"><p className="text-2xl font-bold text-warm-800 truncate">{stat.value}</p><p className="text-xs text-warm-400">{stat.label}</p></div></div>)}</div></Section>

    <Section variant="default" size="md"><div className="flex items-center justify-between mb-8"><h2 className="text-2xl font-semibold text-warm-800">Your Rooms</h2></div>{rooms.length === 0 ? <div className="p-8 rounded-2xl bg-warm-50 border border-warm-100 text-center text-warm-500">Community rooms are being prepared. Check back soon.</div> : <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{rooms.map((room) => { const Icon = iconMap[room.icon] || MessageCircle; return <Link key={room.slug} href={`/community/rooms/${room.slug}`} className="group p-6 rounded-2xl border bg-white border-warm-100 hover:shadow-md hover:border-blush-200 transition-all"><div className="w-12 h-12 rounded-xl bg-plum-50 flex items-center justify-center"><Icon className="h-6 w-6 text-plum-400"/></div><h3 className="mt-4 text-lg font-semibold text-warm-800">{room.name}</h3><p className="mt-1 text-sm text-warm-400">{room.description}</p><div className="mt-4 flex items-center gap-1 text-sm text-blush-400 font-medium">Enter room <ArrowRight className="h-3.5 w-3.5"/></div></Link>; })}</div>}</Section>

    <Section variant="warm" size="md"><h2 className="text-2xl font-semibold text-warm-800 mb-6">Upcoming Events</h2>{events.length === 0 ? <div className="p-8 rounded-xl bg-white border border-warm-100 text-center"><Calendar className="h-10 w-10 text-warm-300 mx-auto mb-3"/><p className="text-warm-500">No events scheduled right now. Check back soon.</p></div> : <div className="space-y-4">{events.map((event) => <div key={event.id} className="p-5 rounded-xl bg-white border border-warm-100 flex flex-col sm:flex-row sm:items-center gap-4 sm:justify-between"><div><h3 className="font-semibold text-warm-800">{event.title}</h3><p className="text-sm text-warm-400">{event.date} at {event.time}</p></div><div className="flex items-center gap-2"><span className="text-xs font-medium text-plum-400 bg-plum-50 px-3 py-1 rounded-full">{event.type}</span></div></div>)}</div>}</Section>
  </>;
}
