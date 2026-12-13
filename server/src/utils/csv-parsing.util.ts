import { HIRING_STAGES_ARRAY } from "@hirelens/contracts/hiring-stages";

export const normalizeStage = (value?: string): string | undefined => {
  if (!value) {
    return;
  }
  const lower = value.trim().toLowerCase();
  if (lower.startsWith("all")) {
    return;
  }
  return HIRING_STAGES_ARRAY.find((stage) => stage.toLowerCase() === lower);
};

export const parseIdList = (ids?: string[] | string): string[] | undefined => {
  if (!ids) {
    return;
  }
  if (Array.isArray(ids)) {
    return ids.filter((id) => typeof id === "string" && id.trim().length > 0);
  }
  if (typeof ids === "string" && ids.trim().length > 0) {
    return ids
      .split(",")
      .map((s) => s.trim())
      .filter((s) => !!s);
  }
  return;
};
