interface CandidateAppliedJob {
  candidateId?: string;
  jobId: string;
  jobTitle: string;
  stage: string;
  ranking: number;
  createdAt: string;

  jobOwnerLabel?: string;
  isSelf?: boolean;

  jobOwnerUserId?: string;

  ownerFavorited?: boolean;
}

export interface TalentPoolCandidate {
  name: string;
  email: string;
  gender: string;
  experience: string;
  education: string;
  phoneNumber: string;
  linkedin: string;
  resume: string;
  appliedJobs: CandidateAppliedJob[];

  favoritedByOtherRecruiters?: boolean;
  skills?: string[];
  skillsSource?: string;
}

export interface TalentPoolSourcingOption {
  userId: string;
  name: string;
  count: number;
}
