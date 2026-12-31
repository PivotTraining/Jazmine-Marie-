import { AdminToggle, BlockBox, UnblockButton } from "@/components/community/admin-buttons";
import { Avatar } from "@/components/community/avatar";
import { call } from "@/lib/community/db";
import { shortDate } from "@/lib/community/dates";
import { requireCommunityAdmin } from "@/lib/community/session";
import type { AdminMember } from "@/lib/community/types";

function standing(member: AdminMember): string {
  if (member.blocked) return "Blocked";
  if (member.isAdmin) return "Admin";
  if (member.paid) return member.status === "trialing" ? "On her free trial" : "Paying";
  if (member.status === "past_due") return "Payment didn't go through, so she's locked out";
  return "Membership ended, so she's locked out";
}

export default async function MembersPage() {
  await requireCommunityAdmin("/community/admin/members");
  const members = await call<AdminMember[]>("community_admin_members");
  const inside = members.filter((member) => !member.blocked && (member.paid || member.isAdmin)).length;
  return (
    <>
      <p className="text-berry-700">{inside} {inside === 1 ? "person" : "people"} can come in right now. A woman shows up here the first time she opens the community, and Stripe decides whether she&apos;s paid up.</p>
      <ul className="card divide-y divide-berry-100">
        {members.map((member) => (
          <li key={member.id} className="flex flex-wrap items-center gap-3 p-5">
            <Avatar person={member} />
            <div className="min-w-48 flex-1"><p className="font-semibold">{member.name}{member.me && " (you)"}</p><p className="break-all text-sm text-berry-700">{member.email}</p>
              <p className="text-sm font-medium text-berry-600">{standing(member)}. Joined {shortDate(member.joinedAt)}.</p>{member.blocked && member.blockedReason && <p className="text-sm">Why: {member.blockedReason}</p>}</div>
            {!member.me && (
              <div className="flex w-full flex-wrap gap-2 sm:w-auto">
                {member.blocked ? <UnblockButton id={member.id} /> : <><AdminToggle id={member.id} name={member.name} isAdmin={member.isAdmin} />{!member.isAdmin && <BlockBox id={member.id} name={member.name} />}</>}
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
