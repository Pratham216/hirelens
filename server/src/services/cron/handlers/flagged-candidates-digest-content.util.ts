import { formatDate } from "@hirelens/shared-utils/date-utils";
import type { IFlaggedCandidateLog } from "@queries/engagement-flags.queries";
import { getBaseServerUrl } from "@utils/public-api-url.util";
import {
  resolveSignedUrl,
  signS3UrlsCached,
} from "../../aws-s3/sign-s3-urls.util";
import { renderDigestTableRow } from "./flagged-candidates-digest-row.util";

export async function buildDigestEmailContent(
  logs: IFlaggedCandidateLog[],
  baseUrl: string = getBaseServerUrl()
): Promise<string> {
  const dateDisplay = formatDate(new Date(), "medium");
  const signedResumeUrls = await signS3UrlsCached(
    logs.map((item) => item.resumeLink),
    { allowAnyS3Host: true }
  );
  const tableRows = logs
    .map((item, idx) =>
      renderDigestTableRow(
        {
          ...item,
          resumeLink:
            resolveSignedUrl(signedResumeUrls, item.resumeLink) ??
            item.resumeLink,
        },
        idx,
        baseUrl
      )
    )
    .join("");
  return `
    <div style="background: #ffffff; padding: 24px; border-radius: 8px; border: 1px solid #e5e7eb; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
      <div style="border-bottom: 2px solid #ef4444; padding-bottom: 12px; margin-bottom: 20px;">
        <h2 style="margin: 0; color: #dc2626; font-size: 22px;">🚩 Daily Flagged Candidates Report</h2>
        <p style="margin: 4px 0 0 0; color: #4b5563; font-size: 14px;">Date: ${dateDisplay} | Total Flagged Candidates: <strong>${logs.length}</strong></p>
      </div>
      <p style="font-size: 14px; margin-bottom: 16px;">
        Below is the list of candidates flagged by authorized team members in the last 24 hours:
      </p>
      <div style="overflow-x: auto;">
        <table style="width: 100%; border-collapse: collapse; font-size: 13px; text-align: left;">
          <thead>
            <tr style="background-color: #fee2e2; color: #991b1b;">
              <th style="padding: 10px; border: 1px solid #fca5a5; text-align: center;">Sno.</th>
              <th style="padding: 10px; border: 1px solid #fca5a5;">Flagged By</th>
              <th style="padding: 10px; border: 1px solid #fca5a5;">Candidate ID</th>
              <th style="padding: 10px; border: 1px solid #fca5a5;">Candidate Name</th>
              <th style="padding: 10px; border: 1px solid #fca5a5;">Candidate Email</th>
              <th style="padding: 10px; border: 1px solid #fca5a5;">Resume Link</th>
              <th style="padding: 10px; border: 1px solid #fca5a5;">Reason Provided</th>
              <th style="padding: 10px; border: 1px solid #fca5a5; text-align: center;">Resume Parsed JSON</th>
              <th style="padding: 10px; border: 1px solid #fca5a5; text-align: center;">CV Grading JSON</th>
            </tr>
          </thead>
          <tbody>
            ${tableRows}
          </tbody>
        </table>
      </div>
      <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #e5e7eb; font-size: 12px; color: #9ca3af; text-align: center;">
        This is an automated digest sent daily at 11:00 AM by HireLens.
      </div>
    </div>
  `;
}
