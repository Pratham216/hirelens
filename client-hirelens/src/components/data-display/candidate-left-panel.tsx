import { cn } from "@hirelens/client-utils/cn";
import { avatarTint } from "@/utils/format/avatar-tint";
import { CalendarDays, GraduationCap, Mail, Pencil, Phone, Briefcase } from "lucide-react";
import { useState } from "react";
import { CandidateEditDetailsDialog } from "@/components/overlays/candidate-edit-details-dialog";
import { CopyableContact } from "@/components/actions/copyable-contact";
import { BrandIcon } from "@/components/primitives/brand-icon";
import { DEFAULT_SKILL_CATEGORY } from "@/constants/candidate-profile.constants";
import type {
  CandidateData,
  ProfileListCandidate,
} from "@/types/candidate-profile";
import {
  resolveInternshipDuration,
  resolveWorkExperienceDuration,
} from "@/utils/map/job-adapters";
import { ensureAbsoluteUrl } from "@/utils/parse/url";
import { CandidateInterviewQuestions } from "./candidate-interview-questions";
import { CandidateNavigation } from "./candidate-navigation";
import { CandidateRequirementMatch } from "./candidate-requirement-match";
import { CandidateSummary } from "./candidate-summary";

export interface CandidateLeftPanelProps {
  candidateData: CandidateData;
  currentCandidateIndex: number | null;
  globalCandidatePosition?: number;
  totalCount: number | null | undefined;
  allCandidates: ProfileListCandidate[] | null;
  onPrevious: () => void;
  onNext: () => void;
}

function initialsOf(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "?"
  );
}

function duration(y: number | string | undefined, m: number | undefined) {
  const years = Number(y) || 0;
  const months = m || 0;
  if (!(years || months)) {
    return "None";
  }
  return [years ? `${years}y` : "", months ? `${months}m` : ""]
    .filter(Boolean)
    .join(" ");
}

function Fact({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="px-4 py-3">
      <p className="text-fg-muted text-xs">{label}</p>
      <p className="mt-1 font-semibold text-fg text-lg leading-none">{value}</p>
    </div>
  );
}

function sourceLabel(candidate: CandidateData) {
  const isImport =
    candidate?.isImported === true || candidate?.sourcedFrom === "Job Import";
  return isImport ? "Imported" : "Uploaded";
}

export function CandidateLeftPanel({
  candidateData,
  currentCandidateIndex,
  globalCandidatePosition,
  totalCount,
  allCandidates,
  onPrevious,
  onNext,
}: CandidateLeftPanelProps) {
  const { years: internY, months: internM } =
    resolveInternshipDuration(candidateData);
  const { years: expY, months: expM } =
    resolveWorkExperienceDuration(candidateData);
  const name = candidateData?.name || "Unnamed candidate";
  const score = candidateData?.aiScore || 0;
  const [editOpen, setEditOpen] = useState(false);
  const candidateId = candidateData?.jobApplicationId || candidateData?._id || "";
  const editedFields = candidateData?.hrEditedFields ?? [];

  return (
    <div className="flex w-[46%] min-w-0 flex-col overflow-y-auto overflow-x-hidden border-border border-r bg-surface-muted">
      <div className="sticky top-0 z-10 flex h-16 shrink-0 items-center border-border border-b bg-white/95 px-5 backdrop-blur">
        <CandidateNavigation
          currentIndex={currentCandidateIndex ?? 0}
          globalPosition={globalCandidatePosition}
          key={`nav-${totalCount ?? allCandidates?.length ?? 0}-${currentCandidateIndex ?? 0}-${globalCandidatePosition ?? 0}`}
          onNext={onNext}
          onPrevious={onPrevious}
          totalCount={totalCount ?? allCandidates?.length ?? 0}
        />
      </div>

      <div className="flex flex-col gap-5 p-6 *:shrink-0">
        <section>
          <div className="flex items-start gap-4">
            <span
              className={cn(
                "flex h-14 w-14 shrink-0 items-center justify-center rounded-full font-semibold text-lg",
                avatarTint(name)
              )}
            >
              {initialsOf(name)}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <h2 className="wrap-break-word font-bold text-2xl text-fg tracking-tight">
                  {name}
                </h2>
                {candidateData?.linkedInLink ? (
                  <a
                    aria-label="LinkedIn profile"
                    className="text-fg-muted hover:text-signal-600"
                    href={ensureAbsoluteUrl(candidateData.linkedInLink)}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    <BrandIcon height={18} name="linkedin" width={18} />
                  </a>
                ) : null}
                {candidateId ? (
                  <button
                    className="ml-auto inline-flex items-center gap-1 rounded-lg border border-border bg-white px-2.5 py-1 font-medium text-fg text-xs hover:bg-surface-muted"
                    onClick={() => setEditOpen(true)}
                    type="button"
                  >
                    <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
                    Edit details
                  </button>
                ) : null}
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-fg-muted text-xs">
                <span className="rounded-full border border-border bg-white px-2 py-0.5 font-medium text-fg">
                  {sourceLabel(candidateData)}
                </span>
                {editedFields.length ? (
                  <span
                    className="rounded-full border border-warning-200 bg-warning-50 px-2 py-0.5 font-medium text-warning-700"
                    title={`Corrected by HR: ${editedFields.join(", ")}`}
                  >
                    Edited by HR: {editedFields.join(", ")}
                  </span>
                ) : null}
                {candidateData?.applyOn ? (
                  <span className="inline-flex items-center gap-1">
                    <CalendarDays aria-hidden="true" className="h-3.5 w-3.5" />
                    Added {candidateData.applyOn}
                  </span>
                ) : null}
              </div>
            </div>
          </div>
          <div className="mt-4 flex flex-col gap-1.5 text-sm">
            {candidateData?.email ? (
              <CopyableContact icon={Mail} label="email" value={candidateData.email} />
            ) : null}
            {candidateData?.mobile ? (
              <CopyableContact icon={Phone} label="phone number" value={candidateData.mobile} />
            ) : null}
          </div>
        </section>

        <section className="grid grid-cols-3 divide-x divide-border rounded-2xl border border-border bg-white">
          <div className="px-4 py-3">
            <p className="text-fg-muted text-xs">Resume score</p>
            <p className="mt-1 font-semibold text-fg text-lg leading-none">
              {score}
              <span className="font-normal text-fg-muted text-xs"> / 100</span>
            </p>
            <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-surface-muted">
              <div
                className="h-full rounded-full bg-signal-500"
                style={{ width: `${Math.max(0, Math.min(100, score))}%` }}
              />
            </div>
          </div>
          <Fact label="Full-time experience" value={duration(expY, expM)} />
          <Fact label="Internships" value={duration(internY, internM)} />
        </section>

        {candidateData?.formattedExperience || candidateData?.formattedEducation ? (
          <section className="divide-y divide-border rounded-2xl border border-border bg-white">
            {candidateData?.formattedExperience ? (
              <div className="flex gap-3 px-4 py-3.5">
                <Briefcase aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-fg-muted" />
                <div className="min-w-0">
                  <p className="text-fg-muted text-xs">Latest role</p>
                  <p className="wrap-break-word text-fg text-sm">
                    {candidateData.formattedExperience}
                  </p>
                </div>
              </div>
            ) : null}
            {candidateData?.formattedEducation ? (
              <div className="flex gap-3 px-4 py-3.5">
                <GraduationCap aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-fg-muted" />
                <div className="min-w-0">
                  <p className="text-fg-muted text-xs">Education</p>
                  <p className="wrap-break-word text-fg text-sm">
                    {candidateData.formattedEducation}
                  </p>
                </div>
              </div>
            ) : null}
          </section>
        ) : null}

        <CandidateSummary summary={candidateData?.summary || ""} />

        {editOpen ? (
          <CandidateEditDetailsDialog
            initial={{
              candidateId,
              name: candidateData?.name || "",
              email: candidateData?.email || "",
              phone: (candidateData?.mobile || "").split(",")[0]?.trim() || "",
              linkedin: candidateData?.linkedInLink || "",
              experienceYears: Number(expY) || 0,
              experienceMonths: Number(expM) || 0,
              skills: candidateData?.extractedSkills ?? [],
            }}
            onOpenChange={setEditOpen}
            open={editOpen}
          />
        ) : null}

        <CandidateRequirementMatch
          candidateId={candidateId}
          goodToHave={candidateData?.softSkills || DEFAULT_SKILL_CATEGORY}
          important={candidateData?.technical || DEFAULT_SKILL_CATEGORY}
          mustHave={candidateData?.experience || DEFAULT_SKILL_CATEGORY}
        />

        {candidateId ? (
          <CandidateInterviewQuestions
            candidateId={candidateId}
            data={candidateData?.interviewQuestions}
          />
        ) : null}
      </div>
    </div>
  );
}
