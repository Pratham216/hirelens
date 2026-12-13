import ScoreGauge from "@/components/data-display/score-gauge";

const FINAL_SCORE_REGEX = /final score of (\d+(\.\d+)?)\/10/i;

export const formatAIInterviewScore = (
  score: number | string | null | undefined
) => {
  if (score === null || score === undefined) {
    return "N/A";
  }

  let numericScore: number | null = null;

  if (typeof score === "number") {
    numericScore = score * 10;
  } else if (typeof score === "string") {
    const match = score.match(FINAL_SCORE_REGEX);
    if (match?.[1]) {
      numericScore = Number.parseFloat(match[1]) * 10;
    }
  }

  if (numericScore !== null && !Number.isNaN(numericScore)) {
    return <ScoreGauge score={numericScore} />;
  }

  return "N/A";
};

