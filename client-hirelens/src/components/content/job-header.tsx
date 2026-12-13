import {
  Briefcase,
  Building2,
  Clock,
  IndianRupee,
  MapPin,
} from "lucide-react";
import { formatExperienceDisplay } from "@hirelens/shared-utils/date-utils";
import { formatSalaryRangeDisplay } from "@hirelens/shared-utils/money";
import { PreviewEditButton } from "@/components/content/preview-section";
import { InlineCheckbox } from "@/components/primitives/inline-checkbox";

interface JobHeaderProps {
  jobTitle: string;
  organization: string;
  locations: string[];
  jobTypes: string[];
  minExperience?: string;
  maxExperience?: string;
  experienceUnit?: string;
  minSalary?: string;
  maxSalary?: string;
  salaryUnit?: string;
  shouldSalaryVisible?: boolean;
  onSalaryVisibilityChange?: (visible: boolean) => void;
  onEdit?: () => void;
  hidePreviewHeading?: boolean;
}

function JobHeader({
  jobTitle,
  organization,
  locations,
  jobTypes,
  minExperience,
  maxExperience,
  experienceUnit,
  minSalary,
  maxSalary,
  salaryUnit,
  shouldSalaryVisible,
  onSalaryVisibilityChange,
  onEdit,
  hidePreviewHeading,
}: JobHeaderProps) {
  const experienceText = formatExperienceDisplay(
    minExperience ?? null,
    maxExperience ?? null,
    experienceUnit ?? null
  );
  const salaryText = formatSalaryRangeDisplay({
    min: minSalary ?? null,
    max: maxSalary ?? null,
    salaryParam: salaryUnit ?? null,
    shouldVisible: shouldSalaryVisible,
  });

  const locationText = locations?.filter(Boolean).join(", ");
  const jobTypeText = jobTypes?.filter(Boolean).join(", ");

  const meta = [
    { key: "org", Icon: Building2, text: organization },
    { key: "loc", Icon: MapPin, text: locationText },
    { key: "type", Icon: Briefcase, text: jobTypeText },
    { key: "exp", Icon: Clock, text: experienceText },
  ].filter((item) => !!item.text);

  return (
    <div>
      {!hidePreviewHeading && (
        <div className="mb-4 pr-10">
          <h2 className="font-semibold text-fg text-lg">Job preview</h2>
          <p className="text-fg-muted text-sm">
            This is how candidates will see the posting.
          </p>
        </div>
      )}
      <div className="relative overflow-hidden rounded-2xl border border-brand-200 bg-linear-to-br from-brand-50 via-white to-white p-5">
        <div className="flex items-start justify-between gap-3">
          <h1 className="min-w-0 font-bold text-2xl text-fg tracking-tight">
            {jobTitle}
          </h1>
          {onEdit ? <PreviewEditButton onClick={onEdit} /> : null}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {meta.map(({ key, Icon, text }) => (
            <span
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-3 py-1 text-fg text-sm"
              key={key}
            >
              <Icon aria-hidden="true" className="h-3.5 w-3.5 text-brand-600" />
              {text}
            </span>
          ))}
        </div>
        {salaryText ? (
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-border border-t pt-3">
            <span className="flex items-center gap-1.5 text-sm">
              <IndianRupee
                aria-hidden="true"
                className="h-4 w-4 text-brand-600"
              />
              <span className="text-fg-muted">CTC</span>
              <span className="font-semibold text-fg">{salaryText}</span>
            </span>
            {shouldSalaryVisible !== undefined && (
              <label
                className="flex cursor-pointer items-center gap-1.5 text-fg-muted text-sm"
                htmlFor="salary-visibility"
              >
                <InlineCheckbox
                  checked={shouldSalaryVisible}
                  id="salary-visibility"
                  onCheckedChange={(next) => {
                    if (onSalaryVisibilityChange) {
                      onSalaryVisibilityChange(next);
                    }
                  }}
                />
                <span>Show salary to candidates</span>
              </label>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default JobHeader;
