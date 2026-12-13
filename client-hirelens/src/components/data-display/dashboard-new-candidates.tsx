import { cn } from "@hirelens/client-utils/cn";
import { avatarTint } from "@/utils/format/avatar-tint";
import { formatDistanceToNow } from "date-fns";
import { CheckCircle2, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { paths } from "@/routes/route-paths";
import type { DashboardNewCandidate } from "@/services/dashboard/dashboard-api";
import { RevealGroup, RevealItem } from "@/components/primitives/motion-reveal";
import { DashboardPanel, PanelSkeleton } from "./dashboard-panel";

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

function appliedLabel(iso: string): string {
  if (!iso) {
    return "";
  }
  return formatDistanceToNow(new Date(iso), { addSuffix: true });
}

function ScorePill({ score }: { score: number | null }) {
  if (score === null) {
    return (
      <span className="rounded-full bg-warning-50 px-2.5 py-1 font-medium text-warning-700 text-xs">
        Needs review
      </span>
    );
  }
  return (
    <span className="rounded-full bg-brand-50 px-2.5 py-1 font-semibold text-brand-700 text-xs">
      Score {score}
    </span>
  );
}

export function DashboardNewCandidates({
  candidates,
  total,
  isLoading,
}: {
  candidates: DashboardNewCandidate[];
  total: number;
  isLoading: boolean;
}) {
  return (
    <DashboardPanel
      badge={
        total > 0 ? (
          <span className="shrink-0 rounded-full bg-brand-600 px-2.5 py-1 font-semibold text-white text-xs">
            {total} new
          </span>
        ) : null
      }
      footerLink={{ to: paths.talentPool(), label: "Open Talent Pool" }}
      subtitle="Not opened yet, newest first"
      title="Waiting for your review"
    >
      {isLoading ? <PanelSkeleton /> : null}
      {!isLoading && candidates.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 px-5 py-10 text-center">
          <CheckCircle2 aria-hidden="true" className="h-8 w-8 text-brand-500" />
          <p className="font-medium text-fg">You're all caught up</p>
          <p className="text-fg-muted text-sm">
            New applicants will show up here.
          </p>
        </div>
      ) : null}
      {!isLoading && candidates.length > 0 ? (
        <RevealGroup as="ul" className="divide-y divide-border">
          {candidates.map((c) => (
            <RevealItem as="li" key={c.candidateId}>
              <Link
                className="group flex items-center gap-3 px-5 py-3 transition-colors hover:bg-brand-50/50"
                to={paths.jobDetailPage(c.jobId, 0, c.candidateId)}
              >
                <span
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-semibold text-xs",
                    avatarTint(c.name)
                  )}
                >
                  {initials(c.name)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium text-fg text-sm">
                    {c.name}
                  </span>
                  <span className="block truncate text-fg-muted text-xs">
                    {c.jobTitle}
                    {c.appliedAt ? ` · ${appliedLabel(c.appliedAt)}` : ""}
                  </span>
                </span>
                <ScorePill score={c.score} />
                <ChevronRight
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 text-fg-muted transition-transform group-hover:translate-x-0.5"
                />
              </Link>
            </RevealItem>
          ))}
        </RevealGroup>
      ) : null}
    </DashboardPanel>
  );
}
