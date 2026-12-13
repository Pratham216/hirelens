import { cn } from "@hirelens/client-utils/cn";
import { useQueryClient } from "@tanstack/react-query";
import { Check, CheckCheck, Minus, X } from "lucide-react";
import { useState } from "react";
import {
  correctionErrorMessage,
  overrideCandidateRating,
} from "@/services/candidate-profile/candidate-corrections.service";
import { notify } from "@/services/notify";
import type { SkillCategory, SkillItem } from "@/types/candidate-profile";
import { getSkillDisplayText } from "@/utils/format/jd-format";
import { getSkillKey } from "@/utils/map/params";

type Verdict = "exceeds" | "meets" | "partial" | "notMeet";

const VERDICT: Record<
  Verdict,
  { label: string; Icon: typeof Check; icon: string; pill: string; bar: string }
> = {
  exceeds: {
    label: "Exceeds",
    Icon: CheckCheck,
    icon: "bg-success-50 text-success-600 ring-success-100",
    pill: "text-success-700",
    bar: "bg-success-500",
  },
  meets: {
    label: "Meets",
    Icon: Check,
    icon: "bg-signal-50 text-signal-600 ring-signal-100",
    pill: "text-signal-700",
    bar: "bg-signal-500",
  },
  partial: {
    label: "Partial",
    Icon: Minus,
    icon: "bg-warning-50 text-warning-600 ring-warning-100",
    pill: "text-warning-700",
    bar: "bg-warning-400",
  },
  notMeet: {
    label: "Missing",
    Icon: X,
    icon: "bg-danger-50 text-danger-500 ring-danger-100",
    pill: "text-danger-600",
    bar: "bg-danger-400",
  },
};

const ORDER: Verdict[] = ["exceeds", "meets", "partial", "notMeet"];

interface Group {
  key: string;
  title: string;
  hint: string;
  skills: SkillCategory;
}

function rowsOf(skills: SkillCategory) {
  // The API groups Partial with Does Not Meet; show it as its own verdict.
  const buckets: Verdict[] = ["exceeds", "meets", "notMeet"];
  const rows = buckets.flatMap((bucket) =>
    (skills?.[bucket as "exceeds" | "meets" | "notMeet"] ?? []).map(
      (item: SkillItem) => ({
        verdict: (bucket === "notMeet" && item.criteria === "Partial"
          ? "partial"
          : bucket) as Verdict,
        item,
      })
    )
  );
  return ORDER.flatMap((verdict) => rows.filter((r) => r.verdict === verdict));
}

function SkillEvidence({ item }: { item: SkillItem }) {
  const evidence = item.detailed_evidence?.trim();
  const missing = (item.missing_elements ?? [])
    .map((m) => m.trim())
    .filter(Boolean);
  if (!(evidence || missing.length)) {
    return null;
  }
  return (
    <div className="mt-1 space-y-1">
      {evidence ? (
        <p className="text-fg-muted text-xs leading-relaxed">
          <span className="font-medium text-fg/80">Evidence: </span>
          {evidence}
        </p>
      ) : null}
      {missing.length ? (
        <p className="text-danger-600 text-xs leading-relaxed">
          <span className="font-medium">Not shown in resume: </span>
          {missing.join("; ")}
        </p>
      ) : null}
    </div>
  );
}

const CRITERIA = ["Exceeds", "Meets", "Partial", "Does Not Meet"] as const;
const CRITERIA_LABEL: Record<string, string> = {
  Exceeds: "Exceeds",
  Meets: "Meets",
  Partial: "Partial",
  "Does Not Meet": "Missing",
};

/** Shows the rating; HR can change it. The AI's original rating is kept and shown. */
function RatingControl({
  candidateId,
  item,
  pillClass,
}: {
  candidateId?: string;
  item: SkillItem;
  pillClass: string;
}) {
  const queryClient = useQueryClient();
  const [saving, setSaving] = useState(false);
  const current = item.criteria || "Does Not Meet";
  const original = item.hr_override?.original_criteria;
  const skill = item.skill;

  if (!(candidateId && skill && item.category)) {
    return (
      <span className={cn("shrink-0 font-medium text-xs", pillClass)}>
        {CRITERIA_LABEL[current] ?? current}
      </span>
    );
  }

  const save = async (criteria: string, reset = false) => {
    setSaving(true);
    try {
      await overrideCandidateRating(candidateId, {
        category: item.category as NonNullable<SkillItem["category"]>,
        skill,
        criteria: criteria as (typeof CRITERIA)[number],
        ...(reset ? { reset: true } : {}),
      });
      await queryClient.invalidateQueries();
      notify.success(reset ? "AI rating restored" : "Rating updated by HR");
    } catch (error) {
      notify.error(correctionErrorMessage(error, "Couldn't update the rating."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex shrink-0 flex-col items-end gap-0.5">
      <select
        aria-label={`Rating for ${skill}`}
        className={cn(
          "cursor-pointer rounded-md border border-transparent bg-transparent py-0.5 pr-1 text-right font-medium text-xs hover:border-border focus:border-signal-500 focus:outline-none disabled:opacity-50",
          pillClass
        )}
        disabled={saving}
        onChange={(e) => save(e.target.value)}
        title="Change the rating if the AI got it wrong"
        value={current}
      >
        {CRITERIA.map((c) => (
          <option key={c} value={c}>
            {CRITERIA_LABEL[c]}
          </option>
        ))}
      </select>
      {original ? (
        <span className="text-[11px] text-warning-700">
          HR override · AI said {CRITERIA_LABEL[original] ?? original}{" "}
          <button
            className="underline hover:text-fg"
            disabled={saving}
            onClick={() => save(original, true)}
            type="button"
          >
            Undo
          </button>
        </span>
      ) : null}
    </div>
  );
}

function GroupBlock({
  title,
  hint,
  skills,
  candidateId,
}: Omit<Group, "key"> & { candidateId?: string }) {
  const rows = rowsOf(skills);
  const total = rows.length;
  const met = rows.filter(
    (r) => r.verdict === "exceeds" || r.verdict === "meets"
  ).length;

  return (
    <div className="py-5 first:pt-0 last:pb-0">
      <div className="flex items-baseline justify-between gap-3">
        <div>
          <h4 className="font-semibold text-fg text-sm">{title}</h4>
          <p className="text-fg-muted text-xs">{hint}</p>
        </div>
        {total > 0 ? (
          <p className="shrink-0 text-fg-muted text-xs">
            <span className="font-semibold text-fg text-sm">{met}</span> of{" "}
            {total} met
          </p>
        ) : null}
      </div>

      {total > 0 ? (
        <>
          <div className="mt-3 flex h-1.5 w-full gap-0.5 overflow-hidden rounded-full bg-surface-muted">
            {ORDER.map((verdict) => {
              const count = rows.filter((r) => r.verdict === verdict).length;
              return count > 0 ? (
                <span
                  className={cn("h-full", VERDICT[verdict].bar)}
                  key={verdict}
                  style={{ width: `${(count / total) * 100}%` }}
                />
              ) : null;
            })}
          </div>
          <ul className="mt-3 divide-y divide-border/70">
            {rows.map(({ verdict, item }) => {
              const v = VERDICT[verdict];
              return (
                <li
                  className="flex items-start gap-3 py-2.5"
                  key={`${verdict}-${getSkillKey(item)}`}
                >
                  <span
                    className={cn(
                      "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ring-1",
                      v.icon
                    )}
                  >
                    <v.Icon aria-hidden="true" className="h-3 w-3" strokeWidth={2.5} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <span
                      className="block text-fg text-sm leading-snug"
                      title={item.skill || item.name || ""}
                    >
                      {getSkillDisplayText(item)}
                    </span>
                    <SkillEvidence item={item} />
                  </div>
                  <RatingControl
                    candidateId={candidateId}
                    item={item}
                    pillClass={v.pill}
                  />
                </li>
              );
            })}
          </ul>
        </>
      ) : (
        <p className="mt-2 text-fg-muted text-sm">
          No requirements in this group.
        </p>
      )}
    </div>
  );
}

export function CandidateRequirementMatch({
  candidateId,
  mustHave,
  important,
  goodToHave,
}: {
  candidateId?: string;
  mustHave: SkillCategory;
  important: SkillCategory;
  goodToHave: SkillCategory;
}) {
  const groups: Group[] = [
    { key: "must", title: "Must have", hint: "Core requirements for the role", skills: mustHave },
    { key: "important", title: "Important", hint: "Strongly preferred", skills: important },
    { key: "good", title: "Good to have", hint: "Nice extras", skills: goodToHave },
  ];

  return (
    <section className="rounded-2xl border border-border bg-white">
      <header className="flex items-center justify-between border-border border-b px-5 py-4">
        <div>
          <h3 className="font-semibold text-fg text-base">Requirement match</h3>
          <p className="text-fg-muted text-xs">
            AI-assessed from the resume. Check the evidence; change a rating if it's wrong.
          </p>
        </div>
        <div className="flex items-center gap-3 text-fg-muted text-xs">
          {ORDER.map((verdict) => (
            <span className="inline-flex items-center gap-1.5" key={verdict}>
              <span className={cn("h-2 w-2 rounded-full", VERDICT[verdict].bar)} />
              {VERDICT[verdict].label}
            </span>
          ))}
        </div>
      </header>
      <div className="divide-y divide-border px-5 py-5">
        {groups.map(({ key, ...group }) => (
          <GroupBlock candidateId={candidateId} key={key} {...group} />
        ))}
      </div>
    </section>
  );
}
