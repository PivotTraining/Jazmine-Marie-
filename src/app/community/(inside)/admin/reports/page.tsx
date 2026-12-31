import Link from "next/link";
import { ReportButtons, RestoreButton } from "@/components/community/admin-buttons";
import { Empty } from "@/components/community/page";
import { Ago } from "@/components/community/time";
import { call } from "@/lib/community/db";
import { requireCommunityAdmin } from "@/lib/community/session";
import type { AdminReports } from "@/lib/community/types";

const REASON: Record<string, string> = {
  unkind: "Unkind or attacking someone", private: "Shares someone's private story", unsafe: "Worried about her safety", spam: "Selling or spam", other: "Something else",
};

export default async function ReportsPage() {
  await requireCommunityAdmin("/community/admin/reports");
  const { open, done, log } = await call<AdminReports>("community_admin_reports");
  // A worry about someone's safety always comes first.
  const sorted = [...open].sort((a, b) => Number(b.reason === "unsafe") - Number(a.reason === "unsafe"));
  return (
    <>
      {sorted.length === 0 ? <Empty>No reports waiting.</Empty> : sorted.map((report) => (
        <article key={report.id} className={`card space-y-4 p-5 sm:p-6 ${report.reason === "unsafe" ? "shadow-[0_0_0_2px_var(--color-pink-600)]" : ""}`}>
          <p className="font-semibold text-pink-700">{REASON[report.reason] ?? "Report"}</p>
          <blockquote className="whitespace-pre-wrap break-words border-l-2 border-berry-300 pl-4">{report.text}</blockquote>
          <p className="text-sm text-berry-700">{report.kind === "dm" ? "Private message" : report.kind === "message" ? "Chat message" : report.kind === "comment" ? "Comment" : "Post"} by <b>{report.author?.name ?? "someone who left"}</b>. Reported by <b>{report.reporter?.name ?? "someone who left"}</b> <Ago iso={report.createdAt} />.{report.note && <> She wrote: {report.note}</>}</p>
          {report.reason === "unsafe" && <p className="text-sm font-medium">Reach out to her yourself. If she may be in danger right now, call 911. In the US, anyone can call or text 988 for a mental health crisis.</p>}
          <ReportButtons reportId={report.id} kind={report.kind} targetId={report.targetId} />
          <p className="text-sm text-berry-700">To block the person, go to <Link href="/community/admin/members" className="font-semibold text-pink-700 underline underline-offset-2">Members</Link>.</p>
        </article>
      ))}
      {done.length > 0 && (
        <section className="card p-5 sm:p-6"><h2 className="text-xl font-semibold">Already handled</h2>
          <ul className="mt-2 divide-y divide-berry-100">{done.map((report) => (
            <li key={report.id} className="flex flex-wrap items-center gap-3 py-3"><span className="min-w-48 flex-1"><b>{report.outcome}</b><span className="line-clamp-2 text-berry-700">{report.text}</span></span>{report.outcome === "Removed" && <RestoreButton kind={report.kind} id={report.targetId} />}</li>
          ))}</ul></section>
      )}
      {log.length > 0 && (
        <section className="card p-5 sm:p-6"><h2 className="text-xl font-semibold">What admins have done</h2>
          <ul className="mt-2 space-y-2 text-sm">{log.map((row) => <li key={row.id}><b>{row.action}</b>{row.detail && ` "${row.detail}"`}, {row.admin ?? "an admin"}, <Ago iso={row.createdAt} /></li>)}</ul></section>
      )}
    </>
  );
}
