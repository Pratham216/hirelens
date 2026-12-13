import { cn } from "@hirelens/client-utils/cn";
import { Check } from "lucide-react";
import { Fragment } from "react";

interface SuccessCountInterface {
  successCount: number;
}

const WIZARD_STEPS = [
  { label: "Job details", hint: "Title, salary and description" },
  { label: "Screening criteria", hint: "Skills that matter most" },
  { label: "Review & publish", hint: "Check and share the link" },
] as const;

const WizardProgress = ({ successCount }: SuccessCountInterface) => {
  const current = Math.min(Math.max(successCount, 1), WIZARD_STEPS.length);

  return (
    <ol
      aria-label="Job posting progress"
      className="flex w-full items-center gap-3 rounded-2xl border border-border bg-white px-5 py-4 shadow-2xs"
    >
      {WIZARD_STEPS.map((step, index) => {
        const n = index + 1;
        const done = n < current;
        const active = n === current;
        return (
          <Fragment key={step.label}>
            {index > 0 ? (
              <li
                aria-hidden="true"
                className="hidden h-0.5 flex-1 overflow-hidden rounded-full bg-border sm:block"
              >
                <span
                  className={cn(
                    "block h-full bg-brand-500 transition-all duration-500",
                    n <= current ? "w-full" : "w-0"
                  )}
                />
              </li>
            ) : null}
            <li
              aria-current={active ? "step" : undefined}
              className="flex min-w-0 items-center gap-3"
            >
              <span
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-semibold text-sm transition-colors",
                  done && "bg-brand-600 text-white",
                  active &&
                    "bg-brand-600 text-white ring-4 ring-brand-100",
                  !(done || active) && "border border-border bg-white text-fg-muted"
                )}
              >
                {done ? <Check aria-hidden="true" className="h-4 w-4" /> : n}
              </span>
              <span className="hidden min-w-0 md:block">
                <span
                  className={cn(
                    "block truncate font-semibold text-sm",
                    active || done ? "text-fg" : "text-fg-muted"
                  )}
                >
                  {step.label}
                </span>
                <span className="block truncate text-fg-muted text-xs">
                  {step.hint}
                </span>
              </span>
            </li>
          </Fragment>
        );
      })}
    </ol>
  );
};

export { WizardProgress };
