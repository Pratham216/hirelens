export interface AppliedJob {
  jobId: unknown;
  jobTitle: string;
  stage: string;

  jobOwnerLabel: string;

  jobOwnerUserId?: string;

  ownerFavorited?: boolean;
}
