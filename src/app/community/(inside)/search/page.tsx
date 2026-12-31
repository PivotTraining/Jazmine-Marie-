import Link from "next/link";
import { Search } from "lucide-react";
import { Avatar } from "@/components/community/avatar";
import { Empty, Page, PageBar } from "@/components/community/page";
import { PostCard } from "@/components/community/post-card";
import { call } from "@/lib/community/db";
import { shortDate } from "@/lib/community/dates";
import { requireCommunity } from "@/lib/community/session";
import type { Person, SearchResults } from "@/lib/community/types";

export const metadata = { title: "Search" };

interface Row { key: string; href: string; text: string; person?: Person }

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : raw ?? "").trim().slice(0, 100);
  const me = await requireCommunity("/community/search");
  const found = q.length >= 2 ? await call<SearchResults>("community_search", { p_query: q }) : null;
  const all: { title: string; rows: Row[] }[] = found ? [
    { title: "People", rows: found.people.map((person) => ({ key: person.id, href: `/community/people/${person.id}`, text: person.name, person })) },
    { title: "Events", rows: found.events.map((event) => ({ key: String(event.id), href: "/community/events", text: `${event.title}, ${shortDate(event.startsAt)}` })) },
    { title: "The Word + The Work", rows: found.topics.map((topic) => ({ key: String(topic.id), href: "/community/rooms/resource-library#topics", text: topic.title })) },
    { title: "Resource Library", rows: found.resources.map((resource) => ({ key: String(resource.id), href: "/community/rooms/resource-library", text: resource.title })) },
  ] : [];
  const groups = all.filter((group) => group.rows.length > 0);

  return (
    <>
      <PageBar title="Search" />
      <Page>
        <form role="search" className="flex gap-2">
          <input name="q" type="search" defaultValue={q} autoFocus={!q} minLength={2} aria-label="Search the community" placeholder="Search posts, people and events" className="field" />
          <button className="btn btn-pink" aria-label="Search"><Search className="h-5 w-5" /></button>
        </form>
        {found && !groups.length && !found.posts.length && <Empty>Nothing found for &ldquo;{q}&rdquo;</Empty>}
        {groups.map((group) => (
          <section key={group.title}>
            <h2 className="mb-2 text-xl font-semibold">{group.title}</h2>
            <ul className="card divide-y divide-berry-100 overflow-hidden">
              {group.rows.map((row) => <li key={row.key}><Link href={row.href} className="flex min-h-14 items-center gap-3 px-5 py-3 font-medium hover:bg-berry-50">{row.person && <Avatar person={row.person} size="sm" />}{row.text}</Link></li>)}
            </ul>
          </section>
        ))}
        {found && found.posts.length > 0 && <section className="space-y-4"><h2 className="text-xl font-semibold">Posts</h2>{found.posts.map((post) => <PostCard key={post.id} post={post} isAdmin={me.isAdmin} showRoom />)}</section>}
      </Page>
    </>
  );
}
