import { ExternalLink, FileText } from "lucide-react";
import type { CandidateData } from "@/types/candidate-profile";
import { safeOpenProxiedFileInNewTab } from "@/utils/file/proxy";
import { ResumeDisplay2 as ResumeDisplay } from "./resume-display";
import { ResumeShareLinkButton } from "./resume-share-link-button";

export function CandidateRightPanelResume({
  candidateData,
  isClient,
}: {
  candidateData: CandidateData;
  isClient: boolean;
}) {
  const resume = candidateData?.resume || "";
  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-white">
      <header className="flex items-center justify-between gap-3 border-border border-b bg-surface-muted/60 px-4 py-2.5">
        <span className="inline-flex items-center gap-2 font-semibold text-fg text-sm">
          <FileText aria-hidden="true" className="h-4 w-4 text-fg-muted" />
          Resume
        </span>
        {resume ? (
          <div className="flex items-center gap-1">
            {!isClient && candidateData._id ? (
              <ResumeShareLinkButton applicationId={candidateData._id} />
            ) : null}
            <button
              className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-fg-muted text-xs hover:bg-white hover:text-fg"
              onClick={() => safeOpenProxiedFileInNewTab(resume)}
              type="button"
            >
              <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
              Open in new tab
            </button>
          </div>
        ) : null}
      </header>
      <ResumeDisplay resumeUrl={resume} />
    </section>
  );
}
