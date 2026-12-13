import { HIRING_STAGES, QUIT_REASONS } from "@hirelens/contracts/hiring-stages";

function toggleStageItem(filter: string[], item: string): string[] {
  return filter.includes(item)
    ? filter.filter((s) => s !== item)
    : [...filter.filter((s) => s !== "All"), item];
}
function applyQuitReasonLogic(
  stage: string,
  nextFilter: string[],
  stageFilter: string[]
): string[] {
  if (!QUIT_REASONS.includes(stage as (typeof QUIT_REASONS)[number])) {
    return nextFilter;
  }
  const isSelecting = !stageFilter.includes(stage);
  const selectedReasons = nextFilter.filter((s) =>
    QUIT_REASONS.includes(s as (typeof QUIT_REASONS)[number])
  );
  if (
    isSelecting &&
    selectedReasons.length === 3 &&
    !nextFilter.includes(HIRING_STAGES.QUIT)
  ) {
    return [...nextFilter, HIRING_STAGES.QUIT];
  }
  if (!isSelecting) {
    return nextFilter.filter((s) => s !== HIRING_STAGES.QUIT);
  }
  return nextFilter;
}
function applyQuitToggleLogic(
  stage: string,
  nextFilter: string[],
  stageFilter: string[]
): string[] {
  if (stage !== HIRING_STAGES.QUIT) {
    return nextFilter;
  }
  const isSelectingQuit = !stageFilter.includes(HIRING_STAGES.QUIT);
  if (isSelectingQuit) {
    const withReasons = [...nextFilter];
    for (const r of QUIT_REASONS) {
      if (!withReasons.includes(r)) {
        withReasons.push(r);
      }
    }
    return withReasons;
  }
  return nextFilter.filter(
    (s) => !QUIT_REASONS.includes(s as (typeof QUIT_REASONS)[number])
  );
}
export function computeNextStageFilter(
  stage: string,
  stageFilter: string[]
): string[] {
  if (stage === "All") {
    return ["All"];
  }

  let nextFilter = toggleStageItem(stageFilter, stage);
  nextFilter = applyQuitReasonLogic(stage, nextFilter, stageFilter);
  nextFilter = applyQuitToggleLogic(stage, nextFilter, stageFilter);

  return nextFilter.length === 0 ? ["All"] : nextFilter;
}
export function formatCandidateProgressLabel(progress: number): string {
  if (progress < 60) {
    return `${progress}% loading data...`;
  }
  return `${progress}% Skill-based grading...`;
}
