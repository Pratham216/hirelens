import { cn } from "@hirelens/client-utils/cn";
import { Check, CheckCheck, X } from "lucide-react";
import type { SkillCategory, SkillItem } from "@/types/candidate-profile";
import { getSkillDisplayText } from "@/utils/format/jd-format";
import { getSkillKey } from "@/utils/map/params";

type Verdict = "exceeds" | "meets" | "notMeet";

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
  notMeet: {
    label: "Missing",
    Icon: X,
    icon: "bg-danger-50 text-danger-500 ring-danger-100",
    pill: "text-danger-600",
    bar: "bg-danger-400",
  },
};

const ORDER: Verdict[] = ["exceeds", "meets", "notMeet"];

interface Group {
  key: string;
  title: string;
  hint: string;
  skills: SkillCategory;
}

function rowsOf(skills: SkillCategory) {
  return ORDER.flatMap((verdict) =>
    (skills?.[verdict] ?? []).map((item: SkillItem) => ({ verdict, item }))
  );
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

function GroupBlock({ title, hint, skills }: Omit<Group, "key">) {
  const rows = rowsOf(skills);
  const total = rows.length;
  const met = rows.filter((r) => r.verdict !== "notMeet").length;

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
                  <span className={cn("shrink-0 font-medium text-xs", v.pill)}>
                    {item.criteria === "Partial" ? "Partial" : v.label}
                  </span>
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
  mustHave,
  important,
  goodToHave,
}: {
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
            AI-assessed from the resume. Check the evidence before deciding.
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
          <GroupBlock key={key} {...group} />
        ))}
      </div>
    </section>
  );
}
