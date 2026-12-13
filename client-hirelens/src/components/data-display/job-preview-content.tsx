import AboutJobSection from "@/components/content/about-job-section";
import JobDescriptionSection from "@/components/content/job-description-section";
import JobHeader from "@/components/content/job-header";
import ScreeningCriteriaSection from "@/components/data-display/screening-criteria-section";
import { PreviewSection } from "@/components/content/preview-section";
import { SelectField } from "@/components/primitives/select-field";
import type { CompanyProfileTab } from "@/types/company-profile";
import { useFinalPreviewState } from "../../hooks/flow/final-preview-state";

interface JobPreviewContentProps {
  onEditJobDescription?: () => void;
  onEditScreeningCriteria?: () => void;
  onEditJobHeader?: () => void;
  onSalaryVisibilityChange?: (visible: boolean) => void;
  onJdHtmlChange?: (content: string) => void;
  showSalaryToggle?: boolean;
  hideCriteriaEditButton?: boolean;
  editMode?: boolean;
  organizationProfiles?: CompanyProfileTab[];
  selectedProfileIndex?: number;
  onProfileSelect?: (profileIndex: number) => void;
  organizationProfileName?: string | null;
  hidePreviewHeading?: boolean;
}

const resolveProfileName = (
  organizationProfileName: string | null | undefined,
  organizationProfiles: CompanyProfileTab[],
  selectedProfileIndex: number
): string => {
  const selectedName =
    organizationProfiles[selectedProfileIndex]?.organization_name?.trim() || "";
  if (selectedName) {
    return selectedName;
  }
  return organizationProfileName?.trim() || "";
};

function JobPreviewContent({
  onEditJobDescription: _onEditJobDescription,
  onEditScreeningCriteria,
  onEditJobHeader,
  onSalaryVisibilityChange,
  onJdHtmlChange,
  showSalaryToggle: _showSalaryToggle = false,
  hideCriteriaEditButton = false,
  editMode = false,
  organizationProfiles = [],
  selectedProfileIndex = 0,
  onProfileSelect,
  organizationProfileName,
  hidePreviewHeading = false,
}: JobPreviewContentProps) {
  const {
    jobSummaryPoints,
    criteriaState,
    jdState,
  } = useFinalPreviewState();

  const handleSalaryVisibilityChange = (visible: boolean) => {
    onSalaryVisibilityChange?.(visible);
  };

  const handleAboutJobChange = (content: string) => {
    onJdHtmlChange?.(content);
  };

  const selectedProfileName = resolveProfileName(
    organizationProfileName,
    organizationProfiles,
    selectedProfileIndex
  );

  return (
    <div className="flex flex-col gap-4">
      <JobHeader
        experienceUnit={jdState.experience}
        hidePreviewHeading={hidePreviewHeading}
        jobTitle={jdState.jobTitle}
        jobTypes={jdState.selectedTypes}
        locations={jdState.selectedLocations}
        maxExperience={jdState.maxExperience}
        maxSalary={jdState.maxSalary}
        minExperience={jdState.minExperience}
        minSalary={jdState.minSalary}
        onEdit={onEditJobHeader}
        onSalaryVisibilityChange={
          jdState.shouldSalaryVisible === undefined
            ? undefined
            : handleSalaryVisibilityChange
        }
        organization={selectedProfileName}
        salaryUnit={jdState.salary}
        shouldSalaryVisible={jdState.shouldSalaryVisible}
      />
      <div className="flex flex-col gap-4">
        {editMode ? (
          <AboutJobSection
            content={jdState.jdHtml || ""}
            onContentChange={handleAboutJobChange}
            readOnly={false}
          />
        ) : (
          <JobDescriptionSection
            jdHtml={jdState.jdHtml}
            jobTitle={jdState.jobTitle}
          />
        )}
        <ScreeningCriteriaSection
          criteriaState={criteriaState}
          hideEditButton={hideCriteriaEditButton}
          jobSummaryPoints={jobSummaryPoints}
          onEdit={onEditScreeningCriteria || (() => undefined)}
        />
        {editMode || onProfileSelect ? (
          <PreviewSection title="Posting profile">
            <div>
              <div>
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <p className="text-fg-muted text-sm">
                    This job is currently posted using{" "}
                    <span className="font-semibold text-fg">
                      {selectedProfileName}
                    </span>
                    .
                  </p>
                  {onProfileSelect && organizationProfiles.length > 1 ? (
                    <div className="w-full md:w-80">
                      <SelectField
                        onChange={(event) =>
                          onProfileSelect(
                            Number.parseInt(event.target.value, 10)
                          )
                        }
                        value={selectedProfileIndex}
                      >
                        {organizationProfiles.map((profile, index) =>
                          (() => {
                            const optionKey = [
                              profile.organization_name?.trim() || "profile",
                              profile.website || "no-website",
                              profile.linkedIn || "no-linkedin",
                              profile.facebook || "no-facebook",
                            ].join("|");
                            return (
                              <option key={optionKey} value={index}>
                                {profile.organization_name?.trim() ||
                                  `Company Profile ${index + 1}`}
                              </option>
                            );
                          })()
                        )}
                      </SelectField>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          </PreviewSection>
        ) : null}
      </div>
    </div>
  );
}

export default JobPreviewContent;
