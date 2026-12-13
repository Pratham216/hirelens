import { DropdownTriggerButton } from "@/components/primitives/dropdown-trigger-button";
import { ChevronDown } from "lucide-react";
import type React from "react";
import { MenuRadioGroup } from "@/components/primitives/menu-radio-group";
import { MenuShell } from "@/components/primitives/menu-shell";
import {
  CANDIDATE_TYPES,
  candidateTypes,
} from "@/constants/candidate-filter-options.constants";

const CANDIDATE_TYPE_LABELS: Record<string, string> = {
  [CANDIDATE_TYPES.ALL_CANDIDATES]: "All Candidates",
  [CANDIDATE_TYPES.INCOMING_LEADS]: "Incoming Leads",
  [CANDIDATE_TYPES.UPLOADED]: "Uploaded",
  [CANDIDATE_TYPES.IMPORTED]: "Imported",
  [CANDIDATE_TYPES.NEW]: "New Candidates",
};

function getCandidateTypeLabel(type: string): string {
  return CANDIDATE_TYPE_LABELS[type] ?? type;
}

export const CandidateTypeDropdown: React.FC<CandidateTypeDropdownProps> = ({
  locationFilter = [],
  candidateTypeCounts,
  onSelect,
  isOpen,
  onOpenChange,
}) => {
  const selectedType =
    locationFilter.includes(CANDIDATE_TYPES.ALL_CANDIDATES) ||
    locationFilter.length === 0
      ? CANDIDATE_TYPES.ALL_CANDIDATES
      : locationFilter[0];

  const handleSelect = (type: string) => {
    onSelect([type]);
    onOpenChange(false);
  };

  const getSelectedLabel = () => {
    return `${getCandidateTypeLabel(selectedType)} (${candidateTypeCounts[selectedType] || 0})`;
  };

  return (
    <MenuShell
      onOpenChange={onOpenChange}
      open={isOpen}
      placement={{ align: "start", showArrow: true, sideOffset: 5 }}
      trigger={
        <DropdownTriggerButton>
          <span className="whitespace-nowrap">{getSelectedLabel()}</span>
          <ChevronDown className="h-4 w-4 shrink-0 text-fg-muted" />
        </DropdownTriggerButton>
      }
    >
      <MenuRadioGroup
        onValueChange={handleSelect}
        options={candidateTypes.map((type) => ({
          value: type,
          label: `${getCandidateTypeLabel(type)} (${candidateTypeCounts[type] || 0})`,
        }))}
        value={selectedType}
      />
    </MenuShell>
  );
};

export interface CandidateTypeDropdownProps {
  locationFilter: string[];
  candidateTypeCounts: Record<string, number>;
  onSelect: (filter: string[]) => void;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}
