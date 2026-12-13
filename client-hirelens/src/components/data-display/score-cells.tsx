import type { FC } from "react";
import { memo } from "react";
import ScoreGauge from "@/components/data-display/score-gauge";
import { formatAIInterviewScore } from "@/utils/format/score";
import { AiScoreHighIcon } from "./ai-score-high-icon";
import { AiScoreLowIcon } from "./ai-score-low-icon";

export type ScoreCellVariant = "gauge" | "ai" | "interview";

export interface ScoreCellProps {
  value: number | string | null | undefined;
  variant?: ScoreCellVariant;
}

const ScoreCellComponent: FC<ScoreCellProps> = ({
  value,
  variant = "gauge",
}) => {
  if (variant === "ai") {
    const numeric = typeof value === "number" ? value : Number(value);
    const isHighScore = numeric > 50;
    return (
      <div className="flex items-center">
        {isHighScore ? <AiScoreHighIcon /> : <AiScoreLowIcon />}
        {value as number}
      </div>
    );
  }
  if (variant === "interview") {
    const formattedScore = formatAIInterviewScore(value);
    return (
      <div className="flex items-center justify-center">
        {typeof formattedScore === "string" ? (
          <p className="text-black text-sm">{formattedScore}</p>
        ) : (
          formattedScore
        )}
      </div>
    );
  }
  return <ScoreGauge score={value} />;
};

export const ScoreCell = memo(ScoreCellComponent);
