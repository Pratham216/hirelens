import { paths } from "@/routes/route-paths";

/** In-app page for a job; publishing takes the recruiter there to upload resumes. */
export function jobDetailPathFor(jobId: string | number): string {
  return paths.jobDetail(String(jobId));
}

