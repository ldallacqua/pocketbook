import { type ReactNode, ViewTransition } from "react";
import { DetailPresence } from "@/components/entries/detail-layer";

// The list and, next to it (desktop) or over it (phone), the detail of the entry tapped: an
// intercepted route in the `detail` slot (design §6.4). Navigation inside this section animates
// the rows and the detail itself, so the page-level crossfade (M10) stays out of it.
export default function TransactionsLayout({
  children,
  detail,
}: {
  children: ReactNode;
  detail: ReactNode;
}) {
  return (
    <ViewTransition default="none">
      <div className="lg:flex lg:items-start lg:gap-6">
        <div className="min-w-0 flex-1">{children}</div>
        <DetailPresence>{detail}</DetailPresence>
      </div>
    </ViewTransition>
  );
}
