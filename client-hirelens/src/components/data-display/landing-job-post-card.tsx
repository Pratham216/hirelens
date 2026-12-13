import { FileText, ListChecks, UserCheck } from "lucide-react";
import postjobfull from "@/assets/postjob.png";
import { PostJobButton } from "@/components/primitives/post-job-button";
import { RevealGroup, RevealItem } from "@/components/primitives/motion-reveal";

export interface LandingJobPostCardProps {
  isSmallScreen: boolean;
  onPostJob: () => void;
  firstName?: string;
}

const STEPS = [
  {
    Icon: FileText,
    title: "Add the job description",
    text: "Upload a file or paste the text.",
  },
  {
    Icon: ListChecks,
    title: "Set screening criteria",
    text: "Review the skills and mark what matters most.",
  },
  {
    Icon: UserCheck,
    title: "Review candidates",
    text: "Every resume gets a score and the reasons behind it.",
  },
];

export function LandingJobPostCard({
  isSmallScreen,
  onPostJob,
  firstName,
}: LandingJobPostCardProps) {
  return (
    <RevealGroup className="relative z-10 w-full max-w-5xl px-6">
      <div className="grid overflow-hidden rounded-3xl border border-border bg-white shadow-xl md:grid-cols-[1.15fr_1fr]">
        <div className="flex flex-col justify-center p-8 md:p-10">
          <RevealItem>
            <span className="inline-flex items-center rounded-full bg-brand-50 px-3 py-1 font-semibold text-brand-700 text-xs uppercase tracking-wide">
              New job
            </span>
          </RevealItem>
          <RevealItem>
            <h2 className="mt-4 font-bold text-3xl text-fg tracking-tight md:text-4xl">
              {firstName ? `Ready to hire, ${firstName}?` : "Ready to hire?"}
            </h2>
            <p className="mt-2 max-w-md text-base text-fg-muted">
              Post a job and HireLens checks every resume against it, so you
              can spend your time on the right people.
            </p>
          </RevealItem>

          <ol className="mt-7 space-y-4">
            {STEPS.map(({ Icon, title, text }, i) => (
              <RevealItem as="li" className="flex items-start gap-3" key={title}>
                <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <Icon aria-hidden="true" className="h-5 w-5" />
                  <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 font-bold text-[10px] text-white">
                    {i + 1}
                  </span>
                </span>
                <span>
                  <span className="block font-semibold text-fg text-sm">
                    {title}
                  </span>
                  <span className="block text-fg-muted text-sm">{text}</span>
                </span>
              </RevealItem>
            ))}
          </ol>

          <RevealItem className="mt-8">
            <PostJobButton onClick={onPostJob} size="lg" />
          </RevealItem>
        </div>

        {isSmallScreen ? null : (
          <div className="relative flex items-center justify-center overflow-hidden bg-linear-to-br from-brand-500 via-brand-600 to-brand-800 p-10">
            <div className="absolute -top-16 -right-16 h-56 w-56 rounded-full bg-white/10" />
            <div className="absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-white/10" />
            <img
              alt=""
              className="relative w-72 drop-shadow-2xl"
              height="288"
              src={postjobfull}
              width="288"
            />
          </div>
        )}
      </div>
    </RevealGroup>
  );
}
