import { useQueryClient } from "@tanstack/react-query";
import { MessageSquareText, RefreshCw, Sparkles } from "lucide-react";
import { useState } from "react";
import { apiClient } from "@/api/client/api-client";
import { correctionErrorMessage } from "@/services/candidate-profile/candidate-corrections.service";
import { notify } from "@/services/notify";
import type { InterviewQuestions } from "@/types/candidate-profile";

const FOCUS_LABEL: Record<string, string> = {
  verify_strength: "Verify a strength",
  probe_gap: "Probe a gap",
  clarify_partial: "Clarify a partial match",
};

export function CandidateInterviewQuestions({
  candidateId,
  data,
}: {
  candidateId: string;
  data?: InterviewQuestions | null;
}) {
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const questions = data?.questions ?? [];

  const generate = async () => {
    setLoading(true);
    try {
      await apiClient.post(
        `/onboarding/candidateprofile/${candidateId}/interview-questions`
      );
      await queryClient.invalidateQueries();
    } catch (error) {
      notify.error(
        correctionErrorMessage(error, "Couldn't generate questions. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="rounded-2xl border border-border bg-white">
      <header className="flex items-center justify-between gap-3 border-border border-b px-5 py-4">
        <div>
          <h3 className="flex items-center gap-2 font-semibold text-fg text-base">
            <MessageSquareText aria-hidden="true" className="h-4 w-4 text-fg-muted" />
            Interview questions
          </h3>
          <p className="text-fg-muted text-xs">
            AI-suggested from this resume's evidence and gaps. Edit or skip as you see fit.
          </p>
        </div>
        {candidateId ? (
          <button
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border bg-white px-3 py-1.5 font-medium text-fg text-xs hover:bg-surface-muted disabled:opacity-50"
            disabled={loading}
            onClick={generate}
            type="button"
          >
            {questions.length ? (
              <RefreshCw aria-hidden="true" className={loading ? "h-3.5 w-3.5 animate-spin" : "h-3.5 w-3.5"} />
            ) : (
              <Sparkles aria-hidden="true" className="h-3.5 w-3.5" />
            )}
            {loading ? "Generating…" : questions.length ? "Regenerate" : "Generate"}
          </button>
        ) : null}
      </header>
      {questions.length ? (
        <ol className="divide-y divide-border/70 px-5">
          {questions.map((q, i) => (
            <li className="py-3" key={`${i}-${q.question}`}>
              <p className="text-fg-muted text-[11px] uppercase tracking-wide">
                {FOCUS_LABEL[q.focus] ?? q.focus} · {q.requirement}
              </p>
              <p className="mt-1 text-fg text-sm leading-snug">
                {i + 1}. {q.question}
              </p>
              <p className="mt-1 text-fg-muted text-xs leading-relaxed">
                <span className="font-medium text-fg/80">Listen for: </span>
                {q.listen_for}
              </p>
            </li>
          ))}
        </ol>
      ) : (
        <p className="px-5 py-4 text-fg-muted text-sm">
          {loading
            ? "Writing questions for this candidate…"
            : "Generate questions that check this candidate's claimed strengths and explore the gaps in their resume."}
        </p>
      )}
    </section>
  );
}
