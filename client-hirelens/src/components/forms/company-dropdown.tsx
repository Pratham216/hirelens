import { ChevronDown } from "lucide-react";
import type React from "react";
import { FilterDropdownCheckboxRow } from "@/components/forms/filter-dropdown-checkbox-row";
import { DropdownTriggerButton } from "@/components/primitives/dropdown-trigger-button";
import { MenuShell } from "@/components/primitives/menu-shell";

const CompanyDropdown: React.FC<CompanyDropdownProps> = ({
  companies,
  companyFilter,
  onCompanyChange,
  companyCounts,
}) => {
  const handleCompanySelect = (company: string) => {
    onCompanyChange(
      companyFilter.includes(company)
        ? companyFilter.filter((c) => c !== company)
        : [...companyFilter, company]
    );
  };

  return (
    <MenuShell
      placement={{ align: "start", sideOffset: 5 }}
      trigger={
        <DropdownTriggerButton>
          Company
          <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0 text-fg-muted" />
        </DropdownTriggerButton>
      }
    >
      <div className="max-h-60 overflow-y-auto overscroll-contain">
        {companies
          .filter(
            (company) =>
              (companyCounts[company] || 0) > 0 ||
              companyFilter.includes(company)
          )
          .map((company) => (
            <FilterDropdownCheckboxRow
              checked={companyFilter.includes(company)}
              count={
                (companyCounts[company] || 0) > 0
                  ? companyCounts[company]
                  : null
              }
              key={company}
              label={company || "Not Selected"}
              onSelect={() => handleCompanySelect(company)}
              optionId={company}
            />
          ))}
      </div>
    </MenuShell>
  );
};

export { CompanyDropdown };

interface CompanyDropdownProps {
  companies: string[];
  companyFilter: string[];
  onCompanyChange: (filter: string[]) => void;
  companyCounts: Record<string, number>;
}
