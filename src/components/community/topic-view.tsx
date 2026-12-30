import Link from "next/link";
import { dayLabel } from "@/lib/community/dates";
import type { Topic, TopicPart } from "@/lib/community/types";
import { Empty } from "./page";
import { RichText } from "./rich-text";

const shortDay = (day: string) => dayLabel(day, { month: "long", day: "numeric" });

/** The Word + The Work: scripture and theology on one side, the brain and a practice on the other. */
export function TopicView({ topic, partId, slug }: { topic: Topic | null; partId: number | null; slug: string }) {
  if (!topic) return <Empty>The first topic isn&apos;t up yet.</Empty>;
  const part = topic.parts.find((p) => p.id === partId) ?? topic.parts.at(-1);
  return (
    <section className="space-y-4">
      <div className="card p-6 sm:p-8">
        <p className="font-bold text-pink-700">{shortDay(topic.startsOn)} to {shortDay(topic.endsOn)}</p>
        <h2 className="mt-1 text-3xl font-bold leading-tight">{topic.title}</h2>
        {topic.summary && <RichText text={topic.summary} className="mt-3 text-lg leading-relaxed text-berry-800" />}
        {topic.parts.length > 1 && (
          <nav aria-label="Parts" className="mt-5 flex flex-wrap gap-2">
            {topic.parts.map((p, index) => (
              <Link key={p.id} href={`/community/rooms/${slug}?part=${p.id}`} scroll={false} aria-current={p.id === part?.id ? "page" : undefined} className={`btn btn-small ${p.id === part?.id ? "btn-pink" : "btn-line"}`}>{index + 1}. {p.title}</Link>
            ))}
          </nav>
        )}
        {topic.nextPartOn && <p className="mt-4 font-semibold text-berry-700">The next part opens {dayLabel(topic.nextPartOn)}.</p>}
      </div>
      {part ? <PartView part={part} /> : null}
      <p><Link href="/community/rooms/resource-library#topics" className="font-bold text-pink-700 hover:underline">Read earlier topics</Link></p>
    </section>
  );
}

export function PartView({ part }: { part: TopicPart }) {
  const sources = part.sources.split("\n").map((line) => line.trim()).filter(Boolean);
  return (
    <article className="overflow-hidden rounded-3xl ring-1 ring-berry-100">
      <div className="bg-white p-6 sm:p-10">
        <p className="display text-3xl text-pink-600 sm:text-4xl">The Word</p>
        <h3 className="mt-2 text-2xl font-bold">{part.title}</h3>
        {part.scriptureText && (
          <blockquote className="mt-5 border-l-[6px] border-pink-500 pl-5">
            <p className="whitespace-pre-wrap text-xl font-semibold leading-relaxed sm:text-2xl">{part.scriptureText}</p>
            {part.scriptureRef && <footer className="mt-2 font-bold text-pink-700">{part.scriptureRef}</footer>}
          </blockquote>
        )}
        {part.theWord && <RichText text={part.theWord} className="mt-6 text-lg leading-[1.75] text-berry-800" />}
      </div>
      {(part.theWork || part.practice) && (
        <div className="bg-berry-900 p-6 text-white sm:p-10">
          <p className="display text-3xl text-pink-300 sm:text-4xl">The Work</p>
          {part.theWork && <div className="mt-4 whitespace-pre-wrap text-lg leading-[1.75]">{part.theWork}</div>}
          {part.practice && <div className="mt-7 rounded-2xl bg-pink-600 p-5 sm:p-6"><h4 className="font-bold">Practice this week</h4><p className="mt-2 whitespace-pre-wrap text-lg leading-relaxed">{part.practice}</p></div>}
        </div>
      )}
      {(part.journal || sources.length > 0) && (
        <div className="bg-pink-100 p-6 sm:p-10">
          {part.journal && <><h4 className="font-bold text-pink-700">Journal</h4><p className="mt-2 whitespace-pre-wrap text-xl font-semibold leading-relaxed">{part.journal}</p></>}
          {sources.length > 0 && (
            <div className={part.journal ? "mt-7" : ""}><h4 className="text-sm font-bold">Where this comes from</h4>
              <ul className="mt-1 space-y-1 text-sm text-berry-800">{sources.map((source) => <li key={source}><RichText text={source} /></li>)}</ul>
            </div>
          )}
        </div>
      )}
    </article>
  );
}
