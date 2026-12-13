import { HIRING_STAGES_VIEW } from "@hirelens/contracts/hiring-stages";

export const HIRING_STAGES = HIRING_STAGES_VIEW;

export type StageMenuWidth = "narrow" | "standard" | "wide";

export const STAGE_MENU_WIDTH_CLASS: Record<StageMenuWidth, string> = {
  narrow: "w-43 min-w-43 max-w-43",
  standard: "w-45 min-w-45 max-w-45",
  wide: "w-57.5 min-w-57.5 max-w-57.5",
};
