import Link from "next/link";
import { saveBook, saveTheme } from "@/app/community/actions";
import { ActionForm, Area, Field } from "@/components/community/forms";
import { call } from "@/lib/community/db";
import { addMonths, monthLabel, todayEastern } from "@/lib/community/dates";
import { requireCommunityAdmin } from "@/lib/community/session";
import type { AdminSetup } from "@/lib/community/types";

export default async function MonthPage({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  const asked = (await searchParams).month ?? "";
  await requireCommunityAdmin("/community/admin/month");
  const months = [0, 1, 2, 3].map((count) => addMonths(todayEastern(), count));
  const month = months.includes(asked) ? asked : months[0];
  const setup = await call<AdminSetup>("community_admin_setup");
  const theme = setup.themes.find((row) => row.month === month);
  const book = setup.books.find((row) => row.month === month);

  return (
    <>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Month">
        {months.map((value) => <Link key={value} href={`/community/admin/month?month=${value}`} aria-current={value === month ? "page" : undefined} className={`btn btn-small ${value === month ? "btn-dark" : "btn-line"}`}>{monthLabel(value)}</Link>)}
      </div>
      {month !== months[0] && <p className="font-medium text-berry-700">Members won&apos;t see this until {monthLabel(month)} starts. Then it changes over by itself.</p>}

      <section className="card p-5 sm:p-7">
        <h2 className="mb-5 text-2xl font-semibold">Healing theme</h2>
        <ActionForm key={`theme-${month}`} action={saveTheme} submit="Save theme">
          <input type="hidden" name="month" value={month} />
          <div className="space-y-5">
            <Field label="Theme" name="title" defaultValue={theme?.title} required maxLength={120} />
            <Area label="A few words to open it" name="intro" defaultValue={theme?.intro} maxLength={4000} />
            <Area label="Scripture" name="scripture" defaultValue={theme?.scripture} maxLength={1000} rows={3} hint="Add the reference and the translation, like Psalm 62:8 (WEB)." />
            <Area label="Questions" name="questions" defaultValue={theme?.questions} maxLength={2000} hint="One on each line." />
          </div>
        </ActionForm>
      </section>

      <section className="card p-5 sm:p-7">
        <h2 className="mb-5 text-2xl font-semibold">Book of the month</h2>
        <ActionForm key={`book-${month}`} action={saveBook} submit="Save book">
          <input type="hidden" name="month" value={month} />
          <div className="space-y-5">
            <Field label="Book" name="title" defaultValue={book?.title} required maxLength={200} />
            <Field label="Author" name="author" defaultValue={book?.author} maxLength={200} />
            <Area label="Why this one" name="note" defaultValue={book?.note} maxLength={4000} />
            <Area label="Reading plan" name="plan" defaultValue={book?.readingPlan} maxLength={4000} hint="One week on each line." />
            <Field label="Where to get it" name="link" type="url" defaultValue={book?.link} placeholder="https://" pattern="https://.+" />
          </div>
        </ActionForm>
      </section>
    </>
  );
}
