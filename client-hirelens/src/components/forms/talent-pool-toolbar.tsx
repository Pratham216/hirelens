import { Search } from "lucide-react";
import { memo } from "react";
import { TalentPoolSourcingFilter } from "@/components/forms/talent-pool-sourcing-filter";
import { TextField } from "@/components/primitives/text-field";
import type { TalentPoolSourcingOption } from "@/types/talent-pool/talent-pool-candidate.types";

export interface TalentPoolToolbarProps {
  searchTerm: string;
  onSearchTermChange: (value: string) => void;
  sourcingFilter: string[];
  onSourcingFilterChange: (values: string[]) => void;
  sourcingOptions: TalentPoolSourcingOption[];
}

function TalentPoolToolbarComponent({
  searchTerm,
  onSearchTermChange,
  sourcingFilter,
  onSourcingFilterChange,
  sourcingOptions,
}: TalentPoolToolbarProps) {
  return (
    <div className="mb-6 rounded-2xl border border-border bg-white p-3 shadow-xs">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-fg-muted" />
          <TextField
            aria-label="Search talent pool candidates"
            onChange={(e) => onSearchTermChange(e.target.value)}
            placeholder="Search by name, email or skills..."
            value={searchTerm}
            variant="search"
          />
        </div>

        <div className="w-full sm:w-auto">
          <TalentPoolSourcingFilter
            onChange={onSourcingFilterChange}
            options={sourcingOptions}
            selected={sourcingFilter}
          />
        </div>
      </div>
    </div>
  );
}

export const TalentPoolToolbar = memo(TalentPoolToolbarComponent);
