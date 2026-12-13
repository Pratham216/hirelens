import { ArrowLeft, ArrowRight } from "lucide-react";

interface NavigationButtonsProps {
  onBack: () => void;
  onNext: () => void;
  backText?: string;
  nextText?: string;
  backLabel?: string;
  nextLabel?: string;
  isNextLoading?: boolean;
  loadingText?: string;
}

function NavigationButtons({
  onBack,
  onNext,
  backText,
  nextText,
  backLabel = "Back",
  nextLabel = "Continue",
  isNextLoading = false,
  loadingText = "Generating...",
}: NavigationButtonsProps) {
  const effectiveBackText = backText ?? backLabel;
  const effectiveNextText = nextText ?? nextLabel;
  const nextLabelText = isNextLoading ? loadingText : effectiveNextText;

  return (
    <div className="mt-6 flex w-full flex-row items-center justify-between gap-4 rounded-2xl border border-border bg-white px-5 py-4 shadow-2xs">
      <button
        className="group inline-flex h-11 items-center gap-2 rounded-lg border border-border bg-white px-5 font-semibold text-fg text-sm hover:border-brand-300 hover:bg-brand-50"
        onClick={onBack}
        type="button"
      >
        <ArrowLeft
          aria-hidden="true"
          className="h-4 w-4 transition-transform group-hover:-translate-x-0.5"
        />
        {effectiveBackText}
      </button>
      <button
        className="group inline-flex h-11 items-center gap-2 rounded-lg bg-brand-600 px-6 font-semibold text-sm text-white shadow-sm hover:bg-brand-700 disabled:opacity-60"
        disabled={isNextLoading}
        onClick={onNext}
        type="button"
      >
        <span className="whitespace-nowrap">{nextLabelText}</span>
        {isNextLoading ? null : (
          <ArrowRight
            aria-hidden="true"
            className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
          />
        )}
      </button>
    </div>
  );
}

export { NavigationButtons };

export default NavigationButtons;
