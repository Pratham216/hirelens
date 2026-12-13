import { JobPostingShell, PostingCard } from "@/components/layout/job-posting-shell";
import { useCallback, useMemo } from "react";
import { useWatch } from "react-hook-form";
import { useLocation, useNavigate } from "react-router-dom";
import { JdFormFieldsSection } from "@/components/forms/jd-form-fields-section";
import { JdEditorSection } from "@/components/forms/jd-upload-form";
import { SavedDataDialog } from "@/components/overlays/saved-data-dialog";
import { useJdFormHandlers } from "@/hooks/form/use-upload-form";
import { useShouldShowBlurred } from "@/hooks/nav/use-visibility";
import { paths } from "@/routes/route-paths";
import type { JDFormData } from "@/schemas/jd-upload-jd-form-schema";
import { captureError } from "@/services/analytics";
import { analyzeJDWithFile } from "@/services/jd-upload-jd-service";
import { notify } from "@/services/notify";
import { useJdStore } from "@/store/stores/jd-store";
import { DEFAULT_JD_FORM_STATE, type JDFormState } from "@/types/jd-upload";
import { useSavedDataDialog } from "../../hooks/dialog/use-saved-data-dialog";
import { useJdFormState } from "../../hooks/form/jd-form-state";

function JDUpload() {
  const {
    form,
    isAnalyzing,
    setIsAnalyzing,
    savedJdInfo,
    setSavedJdInfo,
    criteriaState,
    setCriteriaState,
  } = useJdFormState();

  const {
    handleSubmit,
    control,
    formState: { errors, isSubmitted },
    reset,
  } = form;

  const watchedValues = useWatch({
    control,
    name: ["jdHtml", "shouldSalaryVisible"],
  });

  const jdHtml = watchedValues[0] ?? "";
  const shouldSalaryVisible = watchedValues[1] ?? true;

  const {
    handleFileUpload,
    handleAnalysisSuccess,
    handleAnalysisError,
    handleEditorChange,
    handleSalaryVisibilityChange,
  } = useJdFormHandlers({
    control,
    reset,
    setCriteriaState,
    setSavedJdInfo,
    criteriaState,
  });

  const navigate = useNavigate();
  const location = useLocation();

  const editMode =
    (location.state as { editMode?: boolean })?.editMode ?? false;
  const editJobId = (location.state as { editJobId?: string })?.editJobId;

  const onSubmit = useCallback(
    (data: JDFormData) => {
      setSavedJdInfo(data as JDFormState);
      if (editMode) {
        navigate(paths.finalPreview(), {
          state: {
            editMode: true,
            editJobId,
          },
        });
      } else {
        navigate(paths.criteria(), {
          state: {
            comingFromDuplicateJob: (
              location.state as { comingFromDuplicateJob?: boolean }
            )?.comingFromDuplicateJob,
            jobData: (location.state as { jobData?: unknown })?.jobData,
          },
        });
      }
    },
    [setSavedJdInfo, navigate, editMode, editJobId, location.state]
  );

  const handleFileSelected = useCallback(
    async (file: File) => {
      setIsAnalyzing(true);
      notify.loading("Uploading file...", { id: "analyze-jd" });
      await analyzeJDWithFile({
        file,
        jdHtml: jdHtml || undefined,
      }).then(
        (data) => {
          setIsAnalyzing(false);
          notify.success("JD Analyzed successfully!", { id: "analyze-jd" });
          handleAnalysisSuccess(data);
        },
        (analysisError: unknown) => {
          captureError(analysisError, {
            message: "Failed to analyze JD with file:",
          });
          setIsAnalyzing(false);
          notify.error("Failed to analyze JD. Please try again.", {
            id: "analyze-jd",
          });
          handleAnalysisError(analysisError);
        }
      );
    },
    [jdHtml, setIsAnalyzing, handleAnalysisSuccess, handleAnalysisError]
  );

  const formSubmissionHandlers = useMemo(
    () => ({
      handleFillSavedData: () => {
        reset(savedJdInfo as JDFormData);
      },
      handleClearSavedData: () => {
        reset(DEFAULT_JD_FORM_STATE);
        setSavedJdInfo(DEFAULT_JD_FORM_STATE);
      },
    }),
    [reset, savedJdInfo, setSavedJdInfo]
  );

  const savedJobTitle = useJdStore((state) => state.jdState.jobTitle);

  const incomingNavState = location.state as {
    insideJDFlow?: boolean;
    comingFromDuplicateJob?: boolean;
    editMode?: boolean;
  } | null;
  const shouldAutoFillSavedData = Boolean(
    savedJobTitle &&
      (incomingNavState?.insideJDFlow ||
        incomingNavState?.comingFromDuplicateJob ||
        incomingNavState?.editMode)
  );
  const { isSavedDataOpen, setSavedDataOpen } = useSavedDataDialog(
    Boolean(savedJobTitle) && !shouldAutoFillSavedData
  );

  const shouldShowBlurred = useShouldShowBlurred(
    jdHtml,
    isAnalyzing,
    savedJdInfo.jdHtml
  );

  return (
    <>
      <JobPostingShell
        step={1}
        subtitle="Fill in the basics and add the job description. HireLens reads it to suggest screening criteria."
        title={editMode ? "Edit job" : "Post a new job"}
      >
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <PostingCard subtitle="Shown to candidates on the job page." title="Job details">
            <JdFormFieldsSection
              control={control}
              errors={errors}
              onSalaryVisibilityChange={handleSalaryVisibilityChange}
              shouldSalaryVisible={shouldSalaryVisible}
            />
          </PostingCard>

          <PostingCard
            subtitle="Upload a file or type it in. You can edit it after uploading."
            title="Job description"
          >
            <JdEditorSection
              editMode={editMode}
              errors={errors}
              isAnalyzing={isAnalyzing}
              isSubmitted={isSubmitted}
              jdHtml={jdHtml}
              onAnalysisError={handleAnalysisError}
              onAnalysisSuccess={handleAnalysisSuccess}
              onEditorChange={handleEditorChange}
              onFileSelected={handleFileSelected}
              onFileUpload={handleFileUpload}
              onLoadingChange={setIsAnalyzing}
              onSubmit={handleSubmit(onSubmit)}
              shouldShowBlurred={shouldShowBlurred}
            />
          </PostingCard>
        </div>
      </JobPostingShell>
      <SavedDataDialog
        onContinueWithPrevious={() => {
          setSavedDataOpen(false);
          formSubmissionHandlers.handleFillSavedData();
        }}
        onOpenChange={setSavedDataOpen}
        onStartFresh={() => {
          setSavedDataOpen(false);
          formSubmissionHandlers.handleClearSavedData();
        }}
        open={isSavedDataOpen}
      />
    </>
  );
}

export default JDUpload;
