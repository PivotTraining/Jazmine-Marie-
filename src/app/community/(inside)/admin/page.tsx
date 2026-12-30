import Link from "next/link";
import { ArrowRight, Check, Circle } from "lucide-react";
import { call, cachedCall } from "@/lib/community/db";
import { addMonths, dayLabel, monthLabel, todayEastern } from "@/lib/community/dates";
import { requireCommunityAdmin } from "@/lib/community/session";
import type { AdminSetup, CommunityEvent, Shell } from "@/lib/community/types";

export default async function AdminHome() {
  await requireCommunityAdmin("/community/admin");
  const [setup, shell, events] = await Promise.all([
    call<AdminSetup>("community_admin_setup"),
    cachedCall<Shell>("community_shell"),
    call<{ upcoming: CommunityEvent[] }>("community_event_list"),
  ]);
  const today = todayEastern();
  const thisMonth = addMonths(today, 0);
  const nextMonth = addMonths(today, 1);
  const has = (rows: { month: string }[], month: string) => rows.some((row) => row.month === month);
  const live = setup.topics.filter((topic) => topic.published);
  const current = live.find((topic) => topic.startsOn <= today && topic.endsOn >= today);
  const comingUp = live.find((topic) => topic.startsOn > today);
  const calls = events.upcoming.filter((event) => !event.cancelled);

  const jobs = [
    { done: shell.openReports === 0, text: shell.openReports === 0 ? "No reports waiting" : `${shell.openReports} ${shell.openReports === 1 ? "report needs" : "reports need"} a look`, href: "/community/admin/reports" },
    ...[thisMonth, nextMonth].flatMap((month) => [
      { done: has(setup.themes, month), text: `Healing theme for ${monthLabel(month)}`, href: `/community/admin/month?month=${month}` },
      { done: has(setup.books, month), text: `Book for ${monthLabel(month)}`, href: `/community/admin/month?month=${month}` },
    ]),
    { done: Boolean(current), text: current ? `The Word and the Work: ${current.title}, until ${dayLabel(current.endsOn, { month: "long", day: "numeric" })}` : "The Word and the Work has no topic running", href: "/community/admin/topics" },
    { done: Boolean(comingUp), text: comingUp ? `Next topic is ready: ${comingUp.title}` : "Next topic for The Word and the Work", href: "/community/admin/topics" },
    { done: calls.length > 0, text: calls.length ? `${calls.length} Zoom ${calls.length === 1 ? "call" : "calls"} on the calendar` : "No Zoom calls on the calendar", href: "/community/admin/calls" },
  ];

  return (
    <ul className="card divide-y divide-berry-100">
      {jobs.map((job) => (
        <li key={job.text}>
          <Link href={job.href} className="flex min-h-14 items-center gap-4 px-5 py-3 hover:bg-pink-50">
            {job.done ? <Check className="h-6 w-6 shrink-0 text-sage-500" aria-label="Done" /> : <Circle className="h-6 w-6 shrink-0 text-pink-500" aria-label="To do" />}
            <span className={`flex-1 ${job.done ? "text-berry-700" : "font-bold"}`}>{job.text}</span>
            <ArrowRight className="h-5 w-5 shrink-0 text-berry-600" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
