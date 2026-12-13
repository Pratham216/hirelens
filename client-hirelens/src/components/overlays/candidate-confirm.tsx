import type { SkillItem } from "@hirelens/contracts/rest-onboarding";
import { MapPin, X } from "lucide-react";
import { IconButton } from "@/components/primitives/icon-button";
import { PrimaryButton } from "@/components/primitives/primary-button";
import { SecondaryButton } from "@/components/primitives/secondary-button";
import { StatusBadge } from "@/components/primitives/ui-kit";

const TAG_CLASS_NAME = "px-2 py-0.5 font-medium text-xs";

function SkillSection({
  title,
  skills,
  tone,
}: {
  title: string;
  skills: SkillItem[];
  tone: "success" | "brand" | "info";
}) {
  if (skills.length === 0) {
    return null;
  }
  return (
    <div className="flex flex-col gap-2">
      <h3 className="font-semibold text-fg-muted text-sm uppercase tracking-wider">
        {title}
      </h3>
      <div className="flex flex-wrap gap-1.5">
        {skills.map((skill) => (
          <StatusBadge
            className={TAG_CLASS_NAME}
            key={skill.question}
            tone={tone}
          >
            {skill.shortFormOfSkill || skill.question}
          </StatusBadge>
        ))}
      </div>
    </div>
  );
}

export function CandidateConfirm({
  onClose,
  onConfirm,
  locations,
  skills,
  summary,
}: {
  onClose: () => void;
  onConfirm: () => void;
  locations?: string[];
  skills: SkillItem[];
  summary: string;
}) {
  const mustHaveSkills = skills.filter(
    (skill) => skill.importance === "Very Important"
  );
  const importantSkills = skills.filter(
    (skill) => skill.importance === "Important"
  );
  const goodToHaveSkills = skills.filter(
    (skill) => skill.importance === "Good to Have"
  );

  return (
    <div className="flex h-full min-h-[70vh] w-full flex-col px-6 pt-5 pb-6">
      <div className="relative mb-1 flex w-full shrink-0 items-center justify-center">
        <h3 className="px-8 text-center font-semibold text-fg text-lg">
          Your ideal candidate for the job is summarized
        </h3>
        <div className="absolute right-0">
          <IconButton label="Close" onClick={onClose} size="xs" type="button">
            <X className="h-5 w-5" />
          </IconButton>
        </div>
      </div>

      <div className="mb-4 flex shrink-0 items-center justify-center">
        <MapPin className="mr-1 h-4 w-4 text-fg-muted" />
        <span className="font-semibold text-fg text-sm md:text-base">
          {locations?.join(", ") || "Remote"}
        </span>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto rounded-2xl border border-border bg-surface-muted p-5">
        <div className="flex flex-col gap-5 text-left">
          <SkillSection
            skills={mustHaveSkills}
            title="Must have skills"
            tone="success"
          />
          <SkillSection
            skills={importantSkills}
            title="Important Skills"
            tone="brand"
          />
          <SkillSection
            skills={goodToHaveSkills}
            title="Good to have skills"
            tone="info"
          />
          {summary ? (
            <div className="flex flex-col gap-2">
              <h3 className="font-semibold text-fg-muted text-sm uppercase tracking-wider">
                Ideal Candidate Profile
              </h3>
              <p className="font-normal text-fg text-sm leading-relaxed">
                {summary}
              </p>
            </div>
          ) : null}
        </div>
      </div>

      <div className="mt-5 flex w-full shrink-0 flex-col gap-3 sm:flex-row sm:gap-4">
        <PrimaryButton
          className="min-w-0 flex-1 whitespace-normal text-center"
          onClick={onConfirm}
          type="button"
        >
          Great! This Candidate is a Strong Match
        </PrimaryButton>
        <SecondaryButton
          className="min-w-0 flex-1 whitespace-normal px-4 py-4 text-center"
          onClick={onClose}
          tone="brand-outline"
          type="button"
        >
          Not Quite Right, Let&apos;s Refine the Priorities
        </SecondaryButton>
      </div>
    </div>
  );
}
