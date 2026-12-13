import type React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface CandidateNavigationProps {
  currentIndex: number;

  globalPosition?: number;
  totalCount: number;
  onPrevious: () => void;
  onNext: () => void;
}

export const CandidateNavigation: React.FC<CandidateNavigationProps> = ({
  currentIndex,
  globalPosition,
  totalCount,
  onPrevious,
  onNext,
}) => {
  const displayPosition = globalPosition ?? currentIndex + 1;
  const isFirst =
    globalPosition === undefined ? currentIndex === 0 : globalPosition <= 1;
  const isLast =
    globalPosition === undefined
      ? currentIndex === totalCount - 1
      : globalPosition >= totalCount;

  const navBtn =
    "flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-white text-fg hover:bg-surface-muted disabled:pointer-events-none disabled:opacity-35";
  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-1">
        <button
          aria-label="Previous candidate"
          className={navBtn}
          disabled={isFirst}
          onClick={onPrevious}
          title="Previous (←)"
          type="button"
        >
          <ChevronLeft aria-hidden="true" className="h-4 w-4" />
        </button>
        <button
          aria-label="Next candidate"
          className={navBtn}
          disabled={isLast}
          onClick={onNext}
          title="Next (→)"
          type="button"
        >
          <ChevronRight aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>
      <span className="text-fg-muted text-sm">
        <span className="font-semibold text-fg">{displayPosition}</span> of{" "}
        {totalCount} candidates
      </span>
    </div>
  );
};
