import { Pencil } from "lucide-react";
import type { ReactNode } from "react";

export function PreviewEditButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-brand-200 bg-white px-3 font-semibold text-brand-700 text-sm hover:border-brand-400 hover:bg-brand-50"
      onClick={onClick}
      type="button"
    >
      <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
      Edit
    </button>
  );
}

/** White card with a title row, used for each block of the job preview. */
export function PreviewSection({
  title,
  subtitle,
  onEdit,
  children,
}: {
  title: string;
  subtitle?: string;
  onEdit?: () => void;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-border bg-white shadow-2xs">
      <header className="flex items-center justify-between gap-3 border-border border-b px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <span className="h-5 w-1 rounded-full bg-brand-500" />
          <div>
            <h3 className="font-semibold text-base text-fg">{title}</h3>
            {subtitle ? (
              <p className="text-fg-muted text-xs">{subtitle}</p>
            ) : null}
          </div>
        </div>
        {onEdit ? <PreviewEditButton onClick={onEdit} /> : null}
      </header>
      <div className="px-5 py-4">{children}</div>
    </section>
  );
}
