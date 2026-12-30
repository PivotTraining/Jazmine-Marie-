import { ExternalLink } from "lucide-react";
import { monthLabel } from "@/lib/community/dates";
import type { Book, Theme } from "@/lib/community/types";
import { Empty } from "./page";
import { RichText } from "./rich-text";

export function ThemePanel({ theme }: { theme: Theme | null }) {
  if (!theme) return <Empty>This month&apos;s theme isn&apos;t up yet.</Empty>;
  const questions = theme.questions.split("\n").map((line) => line.trim()).filter(Boolean);
  return (
    <section className="overflow-hidden rounded-3xl bg-pink-600 text-white">
      <div className="p-6 sm:p-9">
        <p className="font-bold text-pink-100">{monthLabel(theme.month)}</p>
        <h2 className="display display-as-written mt-2 text-4xl sm:text-5xl">{theme.title}</h2>
        {theme.intro && <p className="mt-5 max-w-xl whitespace-pre-wrap text-lg leading-relaxed">{theme.intro}</p>}
      </div>
      {(theme.scripture || questions.length > 0) && (
        <div className="grid gap-px bg-pink-700 md:grid-cols-2">
          {theme.scripture && <div className="bg-pink-700 p-6 sm:p-8"><h3 className="font-bold text-pink-100">Scripture</h3><p className="mt-2 whitespace-pre-wrap text-lg leading-relaxed">{theme.scripture}</p></div>}
          {questions.length > 0 && (
            <div className="bg-pink-700 p-6 sm:p-8"><h3 className="font-bold text-pink-100">Questions to sit with</h3>
              <ul className="mt-2 list-disc space-y-2 pl-5 text-lg leading-snug">{questions.map((question) => <li key={question}>{question}</li>)}</ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export function BookPanel({ book }: { book: Book | null }) {
  if (!book) return <Empty>This month&apos;s book isn&apos;t up yet.</Empty>;
  return (
    <section className="rounded-3xl bg-gold-300 p-6 text-berry-900 sm:p-9">
      <p className="font-bold">{monthLabel(book.month)}</p>
      <h2 className="display display-as-written mt-2 text-4xl sm:text-5xl">{book.title}</h2>
      {book.author && <p className="mt-2 text-xl font-bold">{book.author}</p>}
      {book.note && <RichText text={book.note} className="mt-5 max-w-xl text-lg leading-relaxed" />}
      {book.readingPlan && <div className="mt-6 rounded-2xl bg-white p-5"><h3 className="font-bold">Reading plan</h3><p className="mt-2 whitespace-pre-wrap leading-relaxed">{book.readingPlan}</p></div>}
      {book.link && <a href={book.link} target="_blank" rel="noopener noreferrer" className="btn btn-dark mt-6">Get the book<ExternalLink className="h-4 w-4" /></a>}
    </section>
  );
}
