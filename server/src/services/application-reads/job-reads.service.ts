import { findCompanyRecord } from "@queries/job-application-reads.queries";

export async function getCompanyRecordFlow(
  ...args: Parameters<typeof findCompanyRecord>
): Promise<Awaited<ReturnType<typeof findCompanyRecord>>> {
  return await findCompanyRecord(...args);
}

