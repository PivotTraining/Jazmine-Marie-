import { saveResource } from "@/app/community/actions";
import { DeleteButton } from "@/components/community/admin-buttons";
import { ActionForm, Area, Field } from "@/components/community/forms";
import { call } from "@/lib/community/db";
import { requireCommunityAdmin } from "@/lib/community/session";
import type { Resource } from "@/lib/community/types";

function ResourceForm({ resource }: { resource?: Resource }) {
  return (
    <ActionForm action={saveResource} submit={resource ? "Save changes" : "Add to the library"} clearOnSave={!resource}>
      {resource && <input type="hidden" name="id" value={resource.id} />}
      <div className="space-y-5">
        <Field label="Title" name="title" defaultValue={resource?.title} required maxLength={200} />
        <Area label="What it is" name="description" defaultValue={resource?.description} maxLength={1000} rows={2} />
        <div className="grid gap-5 sm:grid-cols-[12rem_1fr]">
          <label className="block"><span className="label">Kind</span>
            <select name="kind" defaultValue={resource?.kind ?? "worksheet"} className="field"><option value="worksheet">Worksheet</option><option value="video">Video</option><option value="audio">Audio</option><option value="link">Link</option></select></label>
          <Field label="Link" name="url" type="url" defaultValue={resource?.url} required placeholder="https://" pattern="https://.+" hint="A Google Drive, Dropbox, YouTube or Zoom recording link works. The link's own sharing settings decide who can open the file." />
        </div>
      </div>
    </ActionForm>
  );
}

export default async function AdminLibraryPage() {
  await requireCommunityAdmin("/community/admin/library");
  const resources = await call<Resource[]>("community_library");
  return (
    <>
      <section className="card p-5 sm:p-7"><h2 className="mb-5 text-2xl font-semibold">Add something</h2><ResourceForm /></section>
      {resources.map((resource) => (
        <details key={resource.id} className="card p-5 sm:p-7"><summary className="cursor-pointer text-lg font-semibold">{resource.title}</summary>
          <div className="mt-5"><ResourceForm resource={resource} /></div>
          <div className="mt-6 border-t border-berry-100 pt-5"><DeleteButton kind="resource" id={resource.id} question="Take this out of the library?" /></div>
        </details>
      ))}
    </>
  );
}
