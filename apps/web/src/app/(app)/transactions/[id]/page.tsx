import { EntryDetail } from "@/components/entries/entry-detail";
import { loadEntryDetail } from "@/server/entry-detail";
import { listHrefFrom } from "@/server/transactions-page";

// A direct visit (a shared link, a reload): the detail as a page of its own.
export default async function EntryDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const data = await loadEntryDetail(id);
  return (
    <div className="mx-auto max-w-xl">
      <EntryDetail
        // Keyed by id only: a refresh after a change must not close an edit the owner just opened.
        key={id}
        {...data}
        closeHref={listHrefFrom(query)}
        variant="page"
      />
    </div>
  );
}
