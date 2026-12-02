import { DetailLayer } from "@/components/entries/detail-layer";
import { EntryDetail } from "@/components/entries/entry-detail";
import { loadEntryDetail } from "@/server/entry-detail";
import { listHrefFrom } from "@/server/transactions-page";

// Opened from the list: shown over it on phones and beside it on desktop.
export default async function InterceptedEntryDetail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const data = await loadEntryDetail(id);
  return (
    <DetailLayer id={id}>
      <EntryDetail
        // Keyed by id only: a refresh after a change must not close an edit the owner just opened.
        key={id}
        {...data}
        closeHref={listHrefFrom(query)}
        variant="layer"
      />
    </DetailLayer>
  );
}
