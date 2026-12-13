export interface TalentPoolAppliedJobItem {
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

export interface TalentPoolCandidateItem {
  id: string;
  name: string;
  email: string;
  phoneNumber?: string;
  linkedin?: string;
  isFavorite?: boolean;
  avatar?: string;
  avatarBgColor?: string;
  topSkills: string[];
  currentRole: string;
  currentCompany: string;
  educationDegree: string;
  educationInstitute: string;
  resumeUrl?: string;
  totalExperienceMonths?: number;
  location?: string;
  gender?: string;
  isTopUniversity?: boolean;
  appliedJobs?: TalentPoolAppliedJobItem[];
}

