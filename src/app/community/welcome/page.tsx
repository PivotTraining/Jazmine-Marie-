import { redirect } from "next/navigation";
import { acceptGuidelines } from "@/app/community/actions";
import { getEntry, signInPath } from "@/lib/community/session";

export const metadata = { title: "Before you come in" };

// These four are a first draft. The words are Jazmine's to change before members see them.
const GUIDELINES = [
  ["What's shared here stays here", "Don't screenshot, repeat or post another woman's story anywhere else, even without her name."],
  ["Be kind, and be honest", "Listen before you advise. Ask first if you're not sure she wants advice."],
  ["No selling", "Keep your business, fundraisers and invitations out of the rooms unless an admin says yes."],
  ["Say something if it isn't right", "Every post and message has a Report button under the three dots. Only the admins see who reported it."],
];

export default async function WelcomePage() {
  const entry = await getEntry();
  if (entry.state === "signed_out") redirect(signInPath("/community"));
  if (entry.state === "ok") redirect("/community");
  if (entry.state !== "guidelines") redirect("/community/closed");
  return (
    <div className="flex min-h-[var(--oc-height)] items-center bg-pink-600 px-4 py-10">
      <div className="mx-auto max-w-2xl rounded-[2rem] bg-white p-7 sm:p-12">
        <h1 className="display text-4xl text-pink-600 sm:text-5xl">Before you come in</h1>
        <p className="mt-3 text-lg text-berry-800">Women talk about real things in here, so everybody agrees to these first.</p>
        <dl className="mt-7 space-y-5">
          {GUIDELINES.map(([title, detail]) => <div key={title}><dt className="text-xl font-bold">{title}</dt><dd className="mt-1 text-berry-800">{detail}</dd></div>)}
        </dl>
        <p className="mt-7 rounded-2xl bg-pink-50 p-5 text-berry-900">This community isn&apos;t therapy, and nobody is watching it around the clock. If you or someone else is in danger, call 911. In the US you can call or text 988 any time for a mental health crisis.</p>
        <form action={acceptGuidelines} className="mt-7"><button className="btn btn-pink w-full text-lg sm:w-auto sm:px-8">I agree, take me in</button></form>
      </div>
    </div>
  );
}
