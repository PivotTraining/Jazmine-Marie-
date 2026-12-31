import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { TopicForm } from "@/components/community/topic-form";
import { call } from "@/lib/community/db";
import { addDays, dayLabel, todayEastern } from "@/lib/community/dates";
import { requireCommunityAdmin } from "@/lib/community/session";
import type { AdminSetup } from "@/lib/community/types";

export default async function TopicsPage() {
  await requireCommunityAdmin("/community/admin/topics");
  const { topics } = await call<AdminSetup>("community_admin_setup");
  const today = todayEastern();
  const short = (day: string) => dayLabel(day, { month: "short", day: "numeric" });
  return (
    <>
      {topics.length > 0 && (
        <ul className="card divide-y divide-berry-100">
          {topics.map((topic) => (
            <li key={topic.id}>
              <Link href={`/community/admin/topics/${topic.id}`} className="flex items-center gap-4 px-5 py-4 hover:bg-berry-50">
                <span className="min-w-0 flex-1"><span className="block text-lg font-semibold">{topic.title}</span>
                  <span className="text-berry-700">{short(topic.startsOn)} to {short(topic.endsOn)}, {topic.parts.length} {topic.parts.length === 1 ? "part" : "parts"}, {!topic.published ? "hidden from members" : topic.startsOn > today ? "starts later" : topic.endsOn >= today ? "running now" : "finished"}</span></span>
                <ArrowRight className="h-5 w-5 shrink-0" />
              </Link>
            </li>
          ))}
        </ul>
      )}
      <section className="card p-5 sm:p-7"><h2 className="mb-5 text-2xl font-semibold">New topic</h2><TopicForm starts={today} ends={addDays(today, 27)} /></section>
    </>
  );
}
