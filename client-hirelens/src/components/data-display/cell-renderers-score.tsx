import type { FC } from "react";
import { memo } from "react";
import { ScoreCell } from "./score-cells";

export interface ScoreCellRendererProps {
  value: number;
}

const ScoreCellRendererComponent: FC<ScoreCellRendererProps> = ({ value }) => (
  <ScoreCell value={value} variant="gauge" />
);

export const ScoreCellRenderer = memo(ScoreCellRendererComponent);
