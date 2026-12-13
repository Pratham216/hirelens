import { Download as DownloadIcon, Upload as UploadIcon } from "lucide-react";

export interface AddCandidatesSectionProps {
  onUploadClick: () => void;
  onImportClick: () => void;
}

function ActionTile({
  onClick,
  icon,
  title,
  hint,
}: {
  onClick: () => void;
  icon: React.ReactNode;
  title: string;
  hint: string;
}) {
  return (
    <button
      className="flex flex-1 flex-col items-start gap-2 rounded-xl border border-border bg-white p-3 text-left hover:border-brand-300 hover:bg-brand-50"
      onClick={onClick}
      type="button"
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
        {icon}
      </span>
      <span>
        <span className="block font-semibold text-fg text-sm">{title}</span>
        <span className="block text-fg-muted text-xs">{hint}</span>
      </span>
    </button>
  );
}

export function AddCandidatesSection({
  onUploadClick,
  onImportClick,
}: AddCandidatesSectionProps) {
  return (
    <section className="rounded-2xl border border-border bg-white p-4 shadow-2xs">
      <h2 className="font-semibold text-base text-fg">Add candidates</h2>
      <p className="mt-0.5 text-fg-muted text-xs">
        Bring more resumes into this job.
      </p>
      <div className="mt-3 flex gap-2">
        <ActionTile
          hint="From your computer"
          icon={<UploadIcon aria-hidden="true" className="h-4 w-4" />}
          onClick={onUploadClick}
          title="Upload resumes"
        />
        <ActionTile
          hint="From another job"
          icon={<DownloadIcon aria-hidden="true" className="h-4 w-4" />}
          onClick={onImportClick}
          title="Import"
        />
      </div>
    </section>
  );
}
