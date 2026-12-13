import { Eye } from "lucide-react";
import type React from "react";
import { memo } from "react";
import { TalentPoolCandidateExperienceCell } from "@/components/data-display/talent-pool-candidate-experience-cell";
import { TalentPoolCandidateInfoCell } from "@/components/data-display/talent-pool-candidate-info-cell";
import { InlineCheckbox } from "@/components/primitives/inline-checkbox";
import { OverlayButton } from "@/components/primitives/overlay-button";
import { SecondaryButton } from "@/components/primitives/secondary-button";
import { TableHeadCell, TableHeadRow } from "@/components/primitives/ui-kit";
import type { TalentPoolCandidateItem } from "@/types/talent-pool/talent-pool-search.types";

const HISTORY_HIT_CLASS =
  "w-full cursor-pointer border-0 bg-transparent p-0 text-left shadow-none";

export interface CandidatesTableSelection {
  selectedIds: ReadonlySet<string>;
  allSelected: boolean;
  onSelectAll: (checked: boolean) => void;
  onSelect: (candidate: TalentPoolCandidateItem, checked: boolean) => void;
}

export interface CandidatesTableProps {
  candidates: TalentPoolCandidateItem[];
  onRowClick: (candidate: TalentPoolCandidateItem) => void;
  onPreviewResume: (candidate: TalentPoolCandidateItem) => void;
  onToggleFavorite?: (
    candidate: TalentPoolCandidateItem,
    e: React.MouseEvent
  ) => void;
  emptyMessage?: string;
  selection?: CandidatesTableSelection;
}

function CandidatesTableComponent({
  candidates,
  onRowClick,
  onPreviewResume,
  onToggleFavorite,
  emptyMessage = "No candidates found matching criteria.",
  selection,
}: CandidatesTableProps) {
  const colSpan = selection ? 5 : 4;

  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-white shadow-xs">
      <table className="w-full table-fixed border-collapse text-left font-medium">
        <colgroup>
          {selection ? <col className="w-10" /> : null}
          <col className="w-[26%]" />
          <col className="w-[30%]" />
          <col className="w-[26%]" />
          <col className="w-44" />
        </colgroup>
        <thead>
          <TableHeadRow>
            {selection ? (
              <TableHeadCell className="w-10 px-4">
                <InlineCheckbox
                  checked={selection.allSelected}
                  label="Select all candidates on this page"
                  onCheckedChange={selection.onSelectAll}
                />
              </TableHeadCell>
            ) : null}
            <TableHeadCell>Name & Contact</TableHeadCell>
            <TableHeadCell>Top Skills</TableHeadCell>
            <TableHeadCell>Experience & Education</TableHeadCell>
            <TableHeadCell align="right" className="whitespace-nowrap px-4">
              Candidate Details
            </TableHeadCell>
          </TableHeadRow>
        </thead>
        <tbody className="divide-y divide-border">
          {candidates.map((cand) => {
            const historyLabel = `Open application history for ${cand.name}`;
            return (
              <tr
                className="transition-colors hover:bg-surface-muted/40"
                key={cand.id}
              >
                {selection ? (
                  <td className="px-4 py-4 align-top">
                    <InlineCheckbox
                      checked={selection.selectedIds.has(cand.id)}
                      label={`Select ${cand.name}`}
                      onCheckedChange={(checked) =>
                        selection.onSelect(cand, checked)
                      }
                    />
                  </td>
                ) : null}
                <td className="overflow-hidden px-6 py-4 align-top">
                  <TalentPoolCandidateInfoCell
                    candidate={cand}
                    onOpenHistory={() => onRowClick(cand)}
                    onToggleFavorite={onToggleFavorite}
                  />
                </td>

                <td className="overflow-hidden px-6 py-4 align-top">
                  <OverlayButton
                    className={HISTORY_HIT_CLASS}
                    label={historyLabel}
                    onClick={() => onRowClick(cand)}
                  >
                    <div className="flex flex-wrap content-start gap-1.5">
                      {cand.topSkills.map((skill) => (
                        <span
                          className="inline-flex items-center rounded-md bg-surface-muted px-2.5 py-1 font-medium text-fg text-xs ring-1 ring-border"
                          key={skill}
                        >
                          {skill}
                        </span>
                      ))}
                      {cand.topSkills.length === 0 ? (
                        <span className="text-fg-muted text-xs">
                          No skills listed
                        </span>
                      ) : null}
                    </div>
                  </OverlayButton>
                </td>

                <td className="overflow-hidden px-6 py-4 align-top">
                  <OverlayButton
                    className={HISTORY_HIT_CLASS}
                    label={historyLabel}
                    onClick={() => onRowClick(cand)}
                  >
                    <TalentPoolCandidateExperienceCell candidate={cand} />
                  </OverlayButton>
                </td>

                <td className="whitespace-nowrap px-4 py-4 text-right align-top">
                  <SecondaryButton
                    className="inline-flex gap-1.5 px-3 py-1.5 text-xs"
                    onClick={() => onPreviewResume(cand)}
                    tone="brand-outline"
                  >
                    <Eye className="h-3 w-3" />
                    <span>View Resume</span>
                  </SecondaryButton>
                </td>
              </tr>
            );
          })}

          {candidates.length === 0 ? (
            <tr>
              <td
                className="px-6 py-12 text-center font-medium text-fg-muted text-sm"
                colSpan={colSpan}
              >
                {emptyMessage}
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
}

export const CandidatesTable = memo(CandidatesTableComponent);
