export const CLIENT_PIPELINE_STAGES = [
  "Client Review",
  "Client Interview",
  "Hired",
  "Joined",
  "Offer Sent",
  "Quit",
] as const;

export const CLIENT_VISIBLE_STAGES = [
  "Client Review",
  "Client Interview",
  "Hired",
  "Joined",
  "Quit",
  "Offer Sent",
] as const;

export function isClientVisibleStage(stage: string): boolean {
  return (CLIENT_VISIBLE_STAGES as readonly string[]).includes(stage);
}

export function buildClientAllowedStageMatch(
  notShortlistedMarker: string
): Record<string, unknown> {
  return {
    $or: [
      { stage: { $in: [...CLIENT_PIPELINE_STAGES] } },
      {
        stage: "Rejected",
        rejectReason: notShortlistedMarker,
      },
    ],
  };
}
