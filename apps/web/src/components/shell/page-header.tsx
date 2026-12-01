import type { ReactNode } from "react";

/** Page title row (design §5.3): title-1 on the left, actions on the right. */
export function PageHeader({ title, actions }: { title: string; actions?: ReactNode }) {
  return (
    <header className="flex min-h-(--header-height) items-center justify-between gap-4 pb-4">
      <h1 className="text-title-1">{title}</h1>
      {actions && <div className="flex items-center gap-1">{actions}</div>}
    </header>
  );
}
