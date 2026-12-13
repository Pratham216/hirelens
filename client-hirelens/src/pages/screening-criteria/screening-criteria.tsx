import { JobPostingShell } from "@/components/layout/job-posting-shell";
import { useAppForm } from "@hirelens/client-utils/app-form";
import { useMemo } from "react";
import { FormProvider, useFieldArray, useWatch } from "react-hook-form";
import { useLocation, useNavigate } from "react-router-dom";
import { NavigationButtons } from "@/components/actions/action-composites";
import { JDFormPreviewBoxes } from "@/components/content/jd-form-preview-boxes";
import { Loading } from "@/components/feedback/loading-screen";
import { WelcomeBanner } from "@/components/feedback/welcome-banner";
import { SkillSection } from "@/components/forms/skill-section";
import { CandidateConfirm } from "@/components/overlays/candidate-confirm";
import { ModalFrame } from "@/components/primitives/modal-frame";
import { CRITERIA_LOADING_MESSAGES } from "@/constants/jd-upload-loading-messages";
import { paths } from "@/routes/route-paths";
import { WIZARD_FORM_VALIDATION } from "@/schemas/form-validation-defaults";
import {
  type CriteriaFormData,
  criteriaFormSchema,
  normalizeSkillItem,
} from "@/schemas/screening-criteria-criteria-form-schema";
import { useCriteriaStore } from "@/store/stores/criteria-store";
import { useJdStore } from "@/store/stores/jd-store";
import { useResponsePointsStore } from "@/store/stores/response-points-store";
import { buildSkillSections } from "@/utils/map/grading";
import { useCandidateConfirmDialog } from "../../hooks/dialog/use-screening-criteria-dialog";
import { useCriteriaFormHandlers } from "../../hooks/form/criteria-form-handlers";

const STRIP_LEADING_DASH_RE = /^[-–—*•]\s+/;

function GENieAssistance() {
  const { isPopupOpen, setIsPopupOpen } = useCandidateConfirmDialog();
  const criteriaState = useCriteriaStore((state) => state.criteriaState);
  const setCriteriaState = useCriteriaStore((state) => state.setCriteriaState);

  const navigate = useNavigate();
  const confirmLocations = useJdStore(
    (state) => state.jdState.selectedLocations
  );
  const confirmSummary =
    useResponsePointsStore((state) => state.responsePoints?.summary) ||
    "Summary not available";
  const confirmSkills = [
    ...(criteriaState.experience || []),
    ...(criteriaState.education || []),
    ...(criteriaState.technical || []),
    ...(criteriaState.softskill || []),
  ];
  const handleConfirmCandidate = () => {
    navigate(paths.finalPreview(), {
      state: {
        sourceJdId,
        comingFromDuplicateJob,
        jobData,
      },
    });
  };

  const initialFormData = useMemo(
    () => ({
      experience: (criteriaState.experience || []).map(normalizeSkillItem),
      education: (criteriaState.education || []).map(normalizeSkillItem),
      technicalSkills: (criteriaState.technical || []).map(normalizeSkillItem),
      softSkills: (criteriaState.softskill || []).map(normalizeSkillItem),
    }),
    [
      criteriaState.experience,
      criteriaState.education,
      criteriaState.technical,
      criteriaState.softskill,
    ]
  );

  const methods = useAppForm<CriteriaFormData>(
    criteriaFormSchema,
    {
      experience: [],
      education: [],
      technicalSkills: [],
      softSkills: [],
    },
    { values: initialFormData, ...WIZARD_FORM_VALIDATION }
  );

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = methods;

  const watchedValues = useWatch({ control }) as CriteriaFormData;

  const location = useLocation();
  const sourceJdId = (location.state as { sourceJdId?: string })?.sourceJdId;
  const comingFromDuplicateJob = (
    location.state as { comingFromDuplicateJob?: boolean }
  )?.comingFromDuplicateJob;
  const jobData = (location.state as { jobData?: unknown })?.jobData;

  const { fullText, jobTitle, handleNextSubmit, handleBackSubmit } =
    useCriteriaFormHandlers({
      onPopupOpen: () => setIsPopupOpen(true),
      sourceJdId,
    });

  const onSubmit = handleSubmit(async (data) => {
    await handleNextSubmit(data);
  });

  const skillSections = buildSkillSections({
    experience: useFieldArray({ control, name: "experience" }),
    education: useFieldArray({ control, name: "education" }),
    technical: useFieldArray({ control, name: "technicalSkills" }),
    softSkills: useFieldArray({ control, name: "softSkills" }),
  });

  return (
    <FormProvider {...methods}>
      <form onSubmit={onSubmit}>
        <JobPostingShell
          step={2}
          subtitle="HireLens suggested these from your job description. Edit, remove or add your own, and set how much each one matters."
          title="Screening criteria"
        >
              <div className="flex w-full flex-col">
                <JDFormPreviewBoxes
                  formClassName="flex min-w-0 flex-col gap-5 lg:w-3/5"
                  fullText={fullText}
                  jobTitle={jobTitle}
                >
                  <WelcomeBanner />
                  {skillSections.map((skillConfig) => (
                    <div key={skillConfig.namePrefix}>
                      <SkillSection
                        control={control}
                        deleteDelay={500}
                        errors={errors}
                        fieldArrayName={skillConfig.fieldArrayName}
                        fields={skillConfig.fields}
                        namePrefix={skillConfig.namePrefix}
                        onAdd={(question) => {
                          const trimmed = question
                            .replace(STRIP_LEADING_DASH_RE, "")
                            .trim();
                          if (trimmed === "") {
                            return;
                          }
                          skillConfig.fields.append({
                            question: trimmed,
                            importance: "Very Important",
                            shortFormOfSkill: trimmed,
                          });
                        }}
                        onDelete={(deleteIndex) => {
                          skillConfig.fields.remove(deleteIndex);
                          const sectionItems =
                            watchedValues[skillConfig.fieldArrayName] ?? [];
                          const updatedSection = sectionItems.filter(
                            (_, i) => i !== deleteIndex
                          );
                          const next = {
                            ...watchedValues,
                            [skillConfig.fieldArrayName]: updatedSection,
                          };
                          setCriteriaState({
                            ...criteriaState,
                            experience: next.experience || [],
                            education: next.education || [],
                            technical: next.technicalSkills || [],
                            softskill: next.softSkills || [],
                          });
                        }}
                        title={skillConfig.title}
                      />
                    </div>
                  ))}
                </JDFormPreviewBoxes>
                <NavigationButtons
                  onBack={() => handleBackSubmit(watchedValues)}
                  onNext={onSubmit}
                />
                {isSubmitting ? (
                  <Loading
                    loading={isSubmitting}
                    texts={CRITERIA_LOADING_MESSAGES}
                  />
                ) : null}
              </div>
          {isPopupOpen ? (
            <ModalFrame
              className="flex min-h-[70vh] max-w-3xl flex-col overflow-hidden"
              description="Review the summarized ideal candidate profile"
              onEscapeKeyDown={(event) => {
                event.preventDefault();
              }}
              onInteractOutside={(event) => {
                event.preventDefault();
              }}
              onOpenChange={(open) => {
                if (!open) {
                  setIsPopupOpen(false);
                }
              }}
              onPointerDownOutside={(event) => {
                event.preventDefault();
              }}
              open={isPopupOpen}
              tall
              title="Confirm candidate"
            >
              <CandidateConfirm
                locations={confirmLocations}
                onClose={() => setIsPopupOpen(false)}
                onConfirm={handleConfirmCandidate}
                skills={confirmSkills}
                summary={confirmSummary}
              />
            </ModalFrame>
          ) : null}
        </JobPostingShell>
      </form>
    </FormProvider>
  );
}

export default GENieAssistance;
