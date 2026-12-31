import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { DeleteButton } from "@/components/community/admin-buttons";
import { PartForm, TopicForm } from "@/components/community/topic-form";
import { call } from "@/lib/community/db";
import { addDays, dayLabel } from "@/lib/community/dates";
import { requireCommunityAdmin } from "@/lib/community/session";
import type { AdminSetup } from "@/lib/community/types";

export default async function TopicPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireCommunityAdmin(`/community/admin/topics/${id}`);
  const topic = (await call<AdminSetup>("community_admin_setup")).topics.find((row) => String(row.id) === id);
  if (!topic) notFound();
  const lastPart = topic.parts.at(-1);
  return (
    <>
      <Link href="/community/admin/topics" className="inline-flex items-center gap-2 font-semibold text-pink-700 hover:underline"><ArrowLeft className="h-5 w-5" />All topics</Link>
      <section className="card p-5 sm:p-7">
        <h2 className="mb-5 text-2xl font-semibold">{topic.title}</h2>
        <TopicForm topic={topic} starts={topic.startsOn} ends={topic.endsOn} />
        <div className="mt-6 border-t border-berry-100 pt-5"><DeleteButton kind="topic" id={topic.id} question="This deletes the topic and all its parts for good. Delete it?" goTo="/community/admin/topics" /></div>
      </section>
      {topic.parts.map((part, index) => (
        <details key={part.id} className="card p-5 sm:p-7">
          <summary className="cursor-pointer text-xl font-semibold">Part {index + 1}: {part.title}<span className="block text-sm font-medium text-berry-600">Opens {dayLabel(part.opensOn)}</span></summary>
          <div className="mt-5"><PartForm topicId={topic.id} part={part} opens={part.opensOn} /></div>
          <div className="mt-6 border-t border-berry-100 pt-5"><DeleteButton kind="part" id={part.id} question="This deletes the part for good. Delete it?" /></div>
        </details>
      ))}
      <section className="card p-5 sm:p-7"><h2 className="mb-5 text-2xl font-semibold">Add a part</h2><PartForm key={topic.parts.length} topicId={topic.id} opens={lastPart ? addDays(lastPart.opensOn, 7) : topic.startsOn} /></section>
    </>
  );
}
