import { notFound } from "next/navigation";
import { Avatar } from "@/components/community/avatar";
import { Page, PageBar } from "@/components/community/page";
import { PersonButtons } from "@/components/community/person-buttons";
import { PostCard } from "@/components/community/post-card";
import { call } from "@/lib/community/db";
import { shortDate } from "@/lib/community/dates";
import { requireCommunity } from "@/lib/community/session";
import type { Profile } from "@/lib/community/types";

export const metadata = { title: "Member" };

export default async function PersonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const me = await requireCommunity(`/community/people/${id}`);
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) notFound();
  const person = await call<Profile | null>("community_person", { p_user: id });
  if (!person) notFound();
  return (
    <>
      <PageBar title={person.name} />
      <Page>
        <section className="card flex items-start gap-5 p-5 sm:p-7">
          <Avatar person={person} />
          <div className="min-w-0 flex-1">
            <p className="font-medium text-berry-700">{person.isAdmin ? "Host" : "Member"} since {shortDate(person.joinedAt)}</p>
            {person.bio && <p className="mt-2 whitespace-pre-wrap text-lg">{person.bio}</p>}
            {!person.me && <PersonButtons person={person} />}
          </div>
        </section>
        {!person.hidden && person.posts.length > 0 && <><h2 className="pt-2 text-xl font-semibold">Recent posts</h2>{person.posts.map((post) => <PostCard key={post.id} post={post} isAdmin={me.isAdmin} showRoom />)}</>}
      </Page>
    </>
  );
}
