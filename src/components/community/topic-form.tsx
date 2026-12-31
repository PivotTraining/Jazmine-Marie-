import { savePart, saveTopic } from "@/app/community/actions";
import type { Topic, TopicPart } from "@/lib/community/types";
import { ActionForm, Area, Check, Field } from "./forms";

export function TopicForm({ topic, starts, ends }: { topic?: Topic; starts: string; ends: string }) {
  return (
    <ActionForm action={saveTopic} submit={topic ? "Save topic" : "Add topic"} clearOnSave={!topic}>
      {topic && <input type="hidden" name="id" value={topic.id} />}
      <div className="space-y-5">
        <Field label="Topic" name="title" defaultValue={topic?.title} required maxLength={140} />
        <Area label="What it's about" name="summary" defaultValue={topic?.summary} maxLength={2000} rows={3} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Starts" name="starts" type="date" defaultValue={topic?.startsOn ?? starts} required />
          <Field label="Ends" name="ends" type="date" defaultValue={topic?.endsOn ?? ends} required hint="A couple of weeks to a month." />
        </div>
        <Check label="Members can see it" name="published" defaultChecked={topic?.published ?? false} />
      </div>
    </ActionForm>
  );
}

export function PartForm({ topicId, part, opens }: { topicId: number; part?: TopicPart; opens: string }) {
  return (
    <ActionForm action={savePart} submit={part ? "Save part" : "Add part"} clearOnSave={!part}>
      <input type="hidden" name="topic" value={topicId} />
      {part && <input type="hidden" name="id" value={part.id} />}
      <div className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-[1fr_12rem]">
          <Field label="Title" name="title" defaultValue={part?.title} required maxLength={140} />
          <Field label="Opens on" name="opens" type="date" defaultValue={part?.opensOn ?? opens} required />
        </div>
        <p className="border-t border-berry-200 pt-5 text-xl font-semibold">The Word</p>
        <Field label="Scripture reference" name="ref" defaultValue={part?.scriptureRef} maxLength={120} placeholder="Psalm 62:8 (World English Bible)" />
        <Area label="Scripture" name="scripture" defaultValue={part?.scriptureText} maxLength={3000} rows={3} />
        <Area label="The theology" name="word" defaultValue={part?.theWord} maxLength={12000} rows={9} />
        <p className="border-t border-berry-200 pt-5 text-xl font-semibold">The Work</p>
        <Area label="What's happening in the brain" name="work" defaultValue={part?.theWork} maxLength={12000} rows={9} hint="Say what a study found and how big it was. Put the study under Where this comes from." />
        <Area label="Practice this week" name="practice" defaultValue={part?.practice} maxLength={4000} rows={3} />
        <Area label="Journal question" name="journal" defaultValue={part?.journal} maxLength={2000} rows={2} />
        <Area label="Where this comes from" name="sources" defaultValue={part?.sources} maxLength={3000} rows={3} hint="One source on each line, with its link." />
      </div>
    </ActionForm>
  );
}
