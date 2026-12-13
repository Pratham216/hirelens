import type { SkillItem } from "@hirelens/contracts/rest-onboarding";
import { PreviewSection } from "@/components/content/preview-section";
import type { CriteriaState, ResponsePoints } from "@/types/job";

interface ScreeningCriteriaSectionProps {
  criteriaState: CriteriaState;
  jobSummaryPoints: ResponsePoints | null;
  onEdit: () => void;
  hideEditButton?: boolean;
}

function ScreeningCriteriaSection({
  criteriaState,
  jobSummaryPoints,
  onEdit,
  hideEditButton = false,
}: ScreeningCriteriaSectionProps) {
  const groups: Array<{ title: string; items: SkillItem[] }> = [
    { title: "Experience:", items: criteriaState.experience },
    { title: "Education:", items: criteriaState.education },
    { title: "Technical Skills:", items: criteriaState.technical },
    { title: "Soft Skills:", items: criteriaState.softskill },
  ].filter((group) => group.items.length > 0);

  const idealPoints = jobSummaryPoints
    ? [
        jobSummaryPoints.FirstPoint,
        jobSummaryPoints.SecondPoint,
        jobSummaryPoints.ThirdPoint,
      ].filter((thisValue) => thisValue && String(thisValue).trim() !== "")
    : [];
  const hasContent = groups.length > 0 || idealPoints.length > 0;

  const IMPORTANCE_TONE: Record<string, string> = {
    "must have": "bg-danger-50 text-danger-700 ring-danger-200",
    important: "bg-warning-50 text-warning-700 ring-warning-200",
    "good to have": "bg-info-50 text-info-700 ring-info-200",
  };

  return (
    <PreviewSection
      onEdit={hideEditButton ? undefined : onEdit}
      subtitle="What resumes are checked against for this job"
      title="Screening criteria"
    >
      {hasContent ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {groups.length > 0 && (
            <div className="space-y-4">
              {groups.map((group) => (
                <div key={group.title}>
                  <p className="mb-2 font-semibold text-fg-muted text-xs uppercase tracking-wide">
                    {group.title.replace(":", "")}
                  </p>
                  <ul className="space-y-1.5">
                    {group.items.map((value) => {
                      const importance = value?.importance || "";
                      return (
                        <li
                          className="flex items-start justify-between gap-3 text-fg text-sm"
                          key={`${value?.question ?? "unknown"}:${importance}`}
                        >
                          <span>{value?.question || "Unknown"}</span>
                          {importance ? (
                            <span
                              className={`shrink-0 rounded-full px-2 py-0.5 font-medium text-xs ring-1 ring-inset ${
                                IMPORTANCE_TONE[importance.toLowerCase()] ??
                                "bg-surface-muted text-fg-muted ring-border"
                              }`}
                            >
                              {importance}
                            </span>
                          ) : null}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          )}
          {idealPoints.length > 0 && (
            <div className="rounded-xl bg-brand-50 p-4">
              <p className="mb-2 font-semibold text-brand-700 text-xs uppercase tracking-wide">
                Ideal candidate
              </p>
              <ul className="space-y-2">
                {idealPoints.map((thisValue) => (
                  <li
                    className="flex gap-2 text-fg text-sm"
                    key={`ideal:${String(thisValue)}`}
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                    {String(thisValue)}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ) : (
        <p className="text-fg-muted text-sm">
          No screening criteria yet. Use Edit to add the skills and experience
          this role needs.
        </p>
      )}
    </PreviewSection>
  );
}

export default ScreeningCriteriaSection;
