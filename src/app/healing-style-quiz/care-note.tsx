import { CARE_NOTE } from "@/lib/quiz-data";

export function CareNote() {
  return (
    <section id="more-help" className="scroll-mt-28 rounded-3xl border border-lav-200 bg-lav-50 p-7 md:p-10">
      <h2 className="text-3xl font-semibold text-berry-800">{CARE_NOTE.heading}</h2>
      <p className="mt-4 leading-relaxed text-warm-800">{CARE_NOTE.body}</p>
      <ul className="mt-6 divide-y divide-lav-200">
        {CARE_NOTE.contacts.map((contact) => (
          <li key={contact.href} className="py-4 first:pt-0 last:pb-0">
            <p className="text-warm-800">{contact.need}</p>
            <a href={contact.href} className="mt-1 inline-block py-1 text-lg font-semibold text-pink-700 underline underline-offset-4">
              {contact.action}
            </a>
            <p className="text-sm text-warm-700">{contact.detail}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
