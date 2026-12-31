import Link from "next/link";
import { ActionForm, Area, Check, Field } from "@/components/community/forms";
import { HiddenList } from "@/components/community/hidden-list";
import { Page, PageBar } from "@/components/community/page";
import { saveProfile } from "@/app/community/actions";
import { getCurrentMembership } from "@/lib/auth";
import { MEMBERSHIP } from "@/lib/constants";
import { call } from "@/lib/community/db";
import { shortDate } from "@/lib/community/dates";
import { requireCommunity } from "@/lib/community/session";
import type { Person } from "@/lib/community/types";

export const metadata = { title: "My profile" };

export default async function ProfilePage() {
  const me = await requireCommunity("/community/profile");
  const [hidden, membership] = await Promise.all([call<Person[]>("community_hidden_list"), getCurrentMembership(me.id)]);
  const until = membership?.currentPeriodEnd ? shortDate(membership.currentPeriodEnd) : null;
  return (
    <>
    <PageBar title="My profile" />
    <Page>
      <section className="card p-5 sm:p-7">
        <ActionForm action={saveProfile} submit="Save">
          <div className="space-y-5">
            <Field label="The name other members see" name="name" defaultValue={me.name} required maxLength={60} hint="A first name or nickname is fine." />
            <Area label="A little about you" name="bio" defaultValue={me.bio} maxLength={500} rows={3} hint="Leave it empty if you'd rather. Your email is never shown to members." />
            <Check label="Other members can send me private messages" name="messages" defaultChecked={me.takesMessages} />
          </div>
        </ActionForm>
      </section>
      <section className="card p-5 sm:p-7">
        <h2 className="text-xl font-semibold">Membership</h2>
        {membership ? (
          <>
            <p className="mt-2 text-berry-700">{MEMBERSHIP.name}, ${MEMBERSHIP.priceMonthly} a month.{until && (membership.status === "trialing" ? ` Your free trial runs until ${until}.` : ` Your next payment is ${until}.`)}</p>
            <form action="/api/billing-portal" method="post" className="mt-4"><button className="btn btn-line">Change your card or cancel</button></form>
          </>
        ) : <p className="mt-2 text-berry-700">{me.isAdmin ? "You're an admin, so you don't need a membership to be here." : "Billing shows up here once Stripe is connected."}</p>}
      </section>
      {hidden.length > 0 && <section className="card p-5 sm:p-7"><h2 className="text-xl font-semibold">Members you&apos;ve hidden</h2><HiddenList people={hidden} /></section>}
      <p><Link href="/community/bookmarks" className="font-semibold text-pink-700 hover:underline">See your bookmarks</Link></p>
      <form action="/api/auth/signout" method="post"><button className="btn btn-line">Sign out</button></form>
    </Page>
    </>
  );
}
