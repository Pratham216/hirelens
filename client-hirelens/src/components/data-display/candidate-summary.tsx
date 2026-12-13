import type React from "react";

export interface CandidateSummaryProps {
  summary: string | string[];
}

export const CandidateSummary: React.FC<CandidateSummaryProps> = ({
  summary,
}) => {
  if (!Array.isArray(summary)) {
    return (
      <div className="w-full max-w-full rounded-2xl border border-border bg-white p-5">
        <div className="flex flex-col justify-start">
          <div className="mb-2 flex items-center justify-between gap-2 text-left">
            <span className="font-semibold text-base text-fg">Summary</span>
            <span className="text-fg-muted text-xs">AI-written, check against the resume</span>
          </div>
          <p className="text-left font-normal text-fg/90 text-sm leading-relaxed">
            {summary || "No summary available."}
          </p>
        </div>
      </div>
    );
  }

  const bulletItems = summary.slice(0, -1);
  const itemOccurrences = new Map<string, number>();

  return (
    <div className="w-full max-w-full rounded-2xl border border-border bg-white p-5">
      <div className="flex flex-col justify-start">
        <div className="mb-2 flex items-center justify-between gap-2 text-left">
          <span className="font-semibold text-base text-fg">Summary</span>
          <span className="text-fg-muted text-xs">AI-written, check against the resume</span>
        </div>
        <p className="text-left font-normal text-fg/90 text-sm leading-relaxed">
          {(summary && summary.length > 0 ? summary.at(-1) : "") || ""}
        </p>
        <ul className="ml-6 list-outside list-disc space-y-1 text-left">
          {bulletItems.map((item) => {
            const occurrence = (itemOccurrences.get(item) ?? 0) + 1;
            itemOccurrences.set(item, occurrence);
            return (
              <li
                className="text-left font-normal text-fg/90 text-sm leading-relaxed"
                key={`${item}:${occurrence}`}
              >
                {item}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};
