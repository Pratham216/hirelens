import { JobPostingShell } from "@/components/layout/job-posting-shell";
import { useEffect, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import JobPreviewContent from "@/components/data-display/job-preview-content";
import NavigationButtons from "@/components/navigation/navigation-buttons";
import { useFinalPreviewProfileSelection } from "@/hooks/flow/use-final-preview";
import { useCompanyProfileQuery } from "@/hooks/query/use-company-query";
import { useJobPreviewQuery } from "@/hooks/query/use-job-queries";
import { useJdState } from "@/hooks/store/use-jd-state";
import { paths } from "@/routes/route-paths";
import { notify } from "@/services/notify";
import { useCriteriaStore } from "@/store/stores/criteria-store";
import { useJdGradingStore } from "@/store/stores/jd-grading-store";
import { useJdStore } from "@/store/stores/jd-store";
import { useResponsePointsStore } from "@/store/stores/response-points-store";
import { createClearJobPostingStates } from "@/utils/storage/keys";

function clearJobPostingStates() {
  createClearJobPostingStates({
    resetJdState: useJdStore.getState().resetJdState,
    resetCriteriaState: useCriteriaStore.getState().resetCriteriaState,
    resetJdGrading: useJdGradingStore.getState().resetJdGrading,
    resetResponsePoints: useResponsePointsStore.getState().resetResponsePoints,
  })();
}
import type { CompanyProfileTab } from "@/types/company-profile";
import type { JobDetails } from "@/types/job";
import { ProfileSelectDialog } from "../../components/forms/profile-select-dialog";
import { useFinalPreviewSubmission } from "../../hooks/flow/final-preview-helpers";
import { useFinalPreviewState } from "../../hooks/flow/final-preview-state";

function FinalPreview() {
  const navigate = useNavigate();
  const location = useLocation();

  const editMode =
    (location.state as { editMode?: boolean })?.editMode ?? false;
  const editJobId = (location.state as { editJobId?: string })?.editJobId;
  const sourceJdId = (location.state as { sourceJdId?: string })?.sourceJdId;
  const comingFromDuplicateJob =
    (location.state as { comingFromDuplicateJob?: boolean })
      ?.comingFromDuplicateJob ?? false;
  const duplicateJobData = (location.state as { jobData?: JobDetails })
    ?.jobData;
  const { data: profileData } = useCompanyProfileQuery(0);
  const { data: editJobData } = useJobPreviewQuery(editMode ? editJobId : null);
  const { setJdState } = useJdState();

  const organizationProfiles: CompanyProfileTab[] = useMemo(
    () =>
      profileData?.organizationProfiles &&
      profileData.organizationProfiles.length > 0
        ? profileData.organizationProfiles
        : [
            {
              organization_name:
                profileData?.organization_name || "Company Profile 1",
            },
          ],
    [profileData]
  );
  const profileOptions = organizationProfiles.map((profile, index) => ({
    index,
    name: profile.organization_name?.trim() || `Company Profile ${index + 1}`,
  }));

  const {
    criteriaState,
    jdState,
    jdGrading,
  } = useFinalPreviewState();

  const { selectedProfileIndex, setSelectedProfileIndex } =
    useFinalPreviewProfileSelection({
      editMode,
      editJobOrganizationProfileIndex: editJobData?.organizationProfileIndex,
      editJobOrganizationProfileId: editJobData?.organizationProfileId,
      editJobOrganizationProfileName: editJobData?.organizationProfileName,
      comingFromDuplicateJob,
      duplicateJobData,
      sourceJdId,
      organizationProfiles,
    });

  const {
    linkGenerated,
    linkPopup,
    setLinkPopup,
    profileModalOpen,
    setProfileModalOpen,
    isPosting,
    handleNextSubmit,
  } = useFinalPreviewSubmission({
    editMode,
    editJobId,
    sourceJdId,
    organizationProfiles,
    setSelectedProfileIndex,
    criteriaState,
    jdState,
    jdGrading,
    isDuplicate: comingFromDuplicateJob,
  });

  // Publishing opens the job's page, where resumes are uploaded.
  useEffect(() => {
    if (!linkPopup || !linkGenerated) {
      return;
    }
    setLinkPopup(false);
    clearJobPostingStates();
    notify.success(editMode ? "Job updated" : "Job published. Upload resumes to start screening.");
    navigate(linkGenerated.startsWith("/") ? linkGenerated : paths.jobs(), { replace: true });
  }, [linkPopup, linkGenerated, setLinkPopup, editMode, navigate]);


  function gotoJD(): void {
    if (editMode) {
      navigate(paths.jdUpload(), {
        state: {
          editMode: true,
          editJobId,
          editSection: "header",
        },
      });
    } else {
      navigate(paths.jdUpload(), { state: { insideJDFlow: true } });
    }
  }
  function gotocriteria(): void {
    navigate(paths.criteria());
  }
  function handleBackSubmit(): void {
    if (editMode) {
      navigate(paths.jdUpload(), {
        state: {
          editMode: true,
          editJobId,
          editSection: "header",
        },
      });
    } else {
      navigate(paths.criteria());
    }
  }

  return (
    <div className="overflow-x-hidden">
      <JobPostingShell
        step={3}
        subtitle="This is how candidates will see the job. Check everything, then create the link to share."
        title={editMode ? "Review changes" : "Review & publish"}
      >
          <div className="flex flex-col gap-4 text-fg">
            <JobPreviewContent
              editMode={editMode}
              hidePreviewHeading
              hideCriteriaEditButton={editMode}
              onEditScreeningCriteria={gotocriteria}
              onEditJobDescription={gotoJD}
              onEditJobHeader={gotoJD}
              onJdHtmlChange={(content) => {
                setJdState((prev) => ({ ...prev, jdHtml: content }));
              }}
              onProfileSelect={setSelectedProfileIndex}
              onSalaryVisibilityChange={(visible) => {
                setJdState((prev) => ({
                  ...prev,
                  shouldSalaryVisible: visible,
                }));
              }}
              organizationProfileName={
                editJobData?.organizationProfileName ??
                duplicateJobData?.organizationProfileName ??
                null
              }
              organizationProfiles={organizationProfiles}
              selectedProfileIndex={selectedProfileIndex}
              showSalaryToggle={true}
            />
            <NavigationButtons
              isNextLoading={isPosting}
              loadingText={editMode ? "Updating..." : "Generating..."}
              nextText={
                editMode
                  ? "Save changes"
                  : "Publish job"
              }
              onBack={handleBackSubmit}
              onNext={() => {
                handleNextSubmit(selectedProfileIndex);
              }}
            />
          </div>
      </JobPostingShell>
      <ProfileSelectDialog
        isGenerating={isPosting}
        onClose={() => setProfileModalOpen(false)}
        onGenerate={() => {
          handleNextSubmit(selectedProfileIndex);
        }}
        onSelectProfile={setSelectedProfileIndex}
        open={profileModalOpen}
        options={profileOptions}
        selectedProfileIndex={selectedProfileIndex}
      />
    </div>
  );
}

export default FinalPreview;
