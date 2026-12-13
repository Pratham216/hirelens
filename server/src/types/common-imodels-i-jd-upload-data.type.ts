const JOB_TYPE = {
  FullTime: "Full Time",
  PartTime: "Part Time",
  Remote: "Remote",
  Internship: "Internship",
  Hybrid: "Hybrid",
  OnSite: "On-Site",
} as const;

type JobType = (typeof JOB_TYPE)[keyof typeof JOB_TYPE];

export interface IJdData {
  job_title: string;
  experience_min: string;
  experience_max: string | null;
  expBasis: string;
  salary_min: string;
  salary_max: string | null;
  salaryBasis: string;
  location: string[];
  job_type: JobType[];
  jdHtml: string;
  jdUrl: string;
  shouldSalaryVisible: boolean;
}
