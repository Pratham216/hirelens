import {
  CLIENT_NOT_SHORTLISTED_MARKER,
  HIRING_STAGES,
} from "@hirelens/contracts/hiring-stages";
import type { PipelineStage } from "mongoose";

type StageFilterCondition = Record<string, unknown>;

export function buildHiringStageFilterCondition(
  selectedStages: string[]
): StageFilterCondition | null {
  if (!selectedStages || selectedStages.length === 0) {
    return null;
  }

  const selected = new Set(selectedStages);
  const wantsResumeReject =
    selected.has(HIRING_STAGES.RESUME_REJECT) ||
    selected.has(HIRING_STAGES.REJECTED);
  const wantsScreeningReject = selected.has(HIRING_STAGES.SCREENING_REJECT);

  const plainStages = selectedStages.filter(
    (stage) =>
      stage !== HIRING_STAGES.RESUME_REJECT &&
      stage !== HIRING_STAGES.SCREENING_REJECT &&
      stage !== HIRING_STAGES.REJECTED
  );

  const expandedPlain = new Set(plainStages);

  const orConditions: StageFilterCondition[] = [];

  if (expandedPlain.size > 0) {
    orConditions.push({ stage: { $in: [...expandedPlain] } });
  }

  if (wantsResumeReject) {
    orConditions.push({ stage: HIRING_STAGES.RESUME_REJECT });
    orConditions.push({
      stage: HIRING_STAGES.REJECTED,
      rejectReason: { $nin: [CLIENT_NOT_SHORTLISTED_MARKER] },
    });
  }

  if (wantsScreeningReject) {
    orConditions.push({ stage: HIRING_STAGES.SCREENING_REJECT });
    orConditions.push({
      stage: HIRING_STAGES.REJECTED,
      rejectReason: CLIENT_NOT_SHORTLISTED_MARKER,
    });
  }

  if (orConditions.length === 0) {
    return null;
  }
  if (orConditions.length === 1) {
    return orConditions[0];
  }
  return { $or: orConditions };
}

export function hiringStageDisplayGroupIdExpression(): Record<string, unknown> {
  return {
    $cond: [
      { $eq: ["$stage", HIRING_STAGES.REJECTED] },
      {
        $cond: [
          {
            $in: [CLIENT_NOT_SHORTLISTED_MARKER, "$rejectReason"],
          },
          HIRING_STAGES.SCREENING_REJECT,
          HIRING_STAGES.RESUME_REJECT,
        ],
      },
      "$stage",
    ],
  };
}

export function matchRejectReasonClassifiableStage(): PipelineStage {
  return {
    $match: {
      $or: [
        { stage: { $ne: HIRING_STAGES.REJECTED } },
        { rejectReason: { $type: "array" } },
      ],
    },
  };
}
