import { ExternalLink, FileText, Headphones, Link2, Play, type LucideIcon } from "lucide-react";
import { Empty } from "./page";
import { PartView } from "./topic-view";
import { call } from "@/lib/community/db";
import { dayLabel } from "@/lib/community/dates";
import type { Resource, ResourceKind, Topic } from "@/lib/community/types";

const KINDS: Record<ResourceKind, { label: string; Icon: LucideIcon }> = {
  video: { label: "Video", Icon: Play }, audio: { label: "Audio", Icon: Headphones }, worksheet: { label: "Worksheet", Icon: FileText }, link: { label: "Link", Icon: Link2 },
};

/** The Resource Library room: files and recordings, then every devotional topic so far. */
export async function LibraryView() {
  const [resources, topics] = await Promise.all([call<Resource[]>("community_library"), call<Topic[]>("community_past_topics")]);
  return (
    <>
      {resources.length === 0 ? <Empty>Nothing here yet.</Empty> : (
        <ul className="card divide-y divide-berry-100">
          {resources.map((resource) => {
            const { Icon, label } = KINDS[resource.kind];
            return (
              <li key={resource.id}>
                <a href={resource.url} target="_blank" rel="noopener noreferrer" className="flex items-start gap-4 p-5 hover:bg-berry-50">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-berry-100 text-berry-800"><Icon strokeWidth={1.75} className="h-5 w-5" /></span>
                  <span className="min-w-0 flex-1"><span className="block text-lg font-semibold">{resource.title}</span>
                    {resource.description && <span className="block text-berry-700">{resource.description}</span>}<span className="text-sm font-medium text-berry-600">{label}</span></span>
                  <ExternalLink className="mt-1 h-5 w-5 shrink-0 text-berry-600" />
                </a>
              </li>
            );
          })}
        </ul>
      )}
      <h2 id="topics" className="pt-6 text-2xl font-semibold">The Word + The Work, every topic</h2>
      {topics.length === 0 ? <Empty>The first topic isn&apos;t up yet.</Empty> : topics.map((topic) => (
        <details key={topic.id} className="card group p-5 sm:p-6">
          <summary className="cursor-pointer text-xl font-semibold">{topic.title}<span className="block text-sm font-medium text-berry-600">Started {dayLabel(topic.startsOn, { month: "long", day: "numeric", year: "numeric" })}</span></summary>
          <div className="mt-5 space-y-6">{topic.parts.map((part) => <PartView key={part.id} part={part} />)}</div>
        </details>
      ))}
    </>
  );
}
