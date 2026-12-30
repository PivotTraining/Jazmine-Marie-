import { saveRoom } from "@/app/community/actions";
import { ActionForm, Check, Field } from "@/components/community/forms";
import { call } from "@/lib/community/db";
import { requireCommunityAdmin } from "@/lib/community/session";
import type { AdminRoom, AdminSetup, RoomKind } from "@/lib/community/types";

const KIND: Record<RoomKind, string> = {
  posts: "Posts and comments", chat: "Open chat", announcements: "Admins post, members comment",
  theme: "Healing theme, then posts", book: "Book of the month, then posts", devotional: "The Word and the Work, then posts",
};

function RoomForm({ room, order }: { room?: AdminRoom; order: number }) {
  return (
    <ActionForm action={saveRoom} submit={room ? "Save room" : "Add room"} clearOnSave={!room}>
      {room && <input type="hidden" name="slug" value={room.slug} />}
      <div className="space-y-5">
        <Field label="Name" name="name" defaultValue={room?.name} required maxLength={60} />
        <Field label="One line about it" name="description" defaultValue={room?.description} maxLength={300} />
        <div className="grid gap-5 sm:grid-cols-2">
          {!room && <label className="block"><span className="label">Kind of room</span><select name="kind" className="field"><option value="posts">Posts and comments</option><option value="chat">Open chat</option></select></label>}
          <Field label="Place in the list" name="order" type="number" min={1} max={999} defaultValue={room?.order ?? order} required />
        </div>
        {room && <Check label="Hide this room from members" name="hidden" defaultChecked={room.hidden} />}
      </div>
    </ActionForm>
  );
}

export default async function RoomsPage() {
  await requireCommunityAdmin("/community/admin/rooms");
  const { rooms } = await call<AdminSetup>("community_admin_setup");
  return (
    <>
      {rooms.map((room) => (
        <details key={room.slug} className="card p-5 sm:p-6"><summary className="cursor-pointer text-lg font-bold">{room.name}{room.hidden && " (hidden)"}<span className="block text-sm font-semibold text-berry-600">{KIND[room.kind]}</span></summary><div className="mt-5"><RoomForm room={room} order={room.order} /></div></details>
      ))}
      <section className="card p-5 sm:p-7"><h2 className="mb-5 text-2xl font-bold">Add a room</h2><RoomForm order={Math.max(0, ...rooms.map((room) => room.order)) + 1} /></section>
    </>
  );
}
