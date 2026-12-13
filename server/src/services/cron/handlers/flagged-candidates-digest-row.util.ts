import { escapeEmailHref, escapeEmailHtml } from "@utils/escape-html.util";

export interface FlaggedDigestRowItem {
  _id: unknown;
  flaggedBy?: string;
  candidateId?: unknown;
  candidateName?: string;
  candidateEmail?: string;
  resumeLink?: string;
  reason?: string;
  resumeParsedData?: unknown;
  cvGrading?: unknown;
}

function renderResumeLinkHtml(resumeLink?: string): string {
  if (resumeLink && resumeLink !== "N/A") {
    const safeLink = escapeEmailHref(resumeLink);
    return `<a href="${safeLink}" target="_blank" style="color: #2563eb; text-decoration: underline;">View Resume</a>`;
  }
  return "N/A";
}

function renderJsonLinkHtml(
  hasData: boolean,
  baseUrl: string,
  logIdStr: string,
  type: "parsed" | "grading"
): string {
  if (!hasData) {
    return "N/A";
  }
  const label = type === "parsed" ? "View Parsed JSON" : "View CV Grading JSON";
  return `<a href="${baseUrl}/api/v1/dashboard/candidate/flagged-log/${logIdStr}/json/${type}" target="_blank" style="color: #2563eb; font-weight: bold; text-decoration: underline;">${label}</a>`;
}

export function renderDigestTableRow(
  item: FlaggedDigestRowItem,
  idx: number,
  baseUrl: string
): string {
  const sno = idx + 1;
  const flaggedBy = escapeEmailHtml(item.flaggedBy ?? null) || "N/A";
  const candidateId = item.candidateId
    ? escapeEmailHtml(String(item.candidateId))
    : "N/A";
  const candidateName = escapeEmailHtml(item.candidateName ?? null) || "N/A";
  const candidateEmail = escapeEmailHtml(item.candidateEmail ?? null) || "N/A";
  const resumeLinkHtml = renderResumeLinkHtml(item.resumeLink);
  const reasonHtml = item.reason ? escapeEmailHtml(item.reason ?? null) : "N/A";
  const logIdStr = String(item._id);
  const parsedJsonHtml = renderJsonLinkHtml(
    Boolean(item.resumeParsedData),
    baseUrl,
    logIdStr,
    "parsed"
  );
  const cvGradingHtml = renderJsonLinkHtml(
    Boolean(item.cvGrading),
    baseUrl,
    logIdStr,
    "grading"
  );
  const bgColor = idx % 2 === 0 ? "#ffffff" : "#f9fafb";
  return `
    <tr style="background-color: ${bgColor};">
      <td style="padding: 10px; border: 1px solid #e5e7eb; text-align: center;">${sno}</td>
      <td style="padding: 10px; border: 1px solid #e5e7eb;">${flaggedBy}</td>
      <td style="padding: 10px; border: 1px solid #e5e7eb; font-family: monospace; font-size: 12px;">${candidateId}</td>
      <td style="padding: 10px; border: 1px solid #e5e7eb; font-weight: 600;">${candidateName}</td>
      <td style="padding: 10px; border: 1px solid #e5e7eb;">${candidateEmail}</td>
      <td style="padding: 10px; border: 1px solid #e5e7eb;">${resumeLinkHtml}</td>
      <td style="padding: 10px; border: 1px solid #e5e7eb; color: #991b1b; background-color: #fef2f2; font-size: 13px;">${reasonHtml}</td>
      <td style="padding: 10px; border: 1px solid #e5e7eb; text-align: center;">${parsedJsonHtml}</td>
      <td style="padding: 10px; border: 1px solid #e5e7eb; text-align: center;">${cvGradingHtml}</td>
    </tr>
  `;
}
