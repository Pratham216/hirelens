import type { UserLoginActivityRow } from "@queries/login-activity.queries";
import { escapeEmailHtml } from "@utils/escape-html.util";

export interface LoginActivityTotals {
  users: number;
  signIns: number;
  signOuts: number;
  otpsSent: number;
  distinctIps: number;
}

export function summarizeLoginActivity(
  rows: UserLoginActivityRow[],
  distinctIps: number
): LoginActivityTotals {
  const totals: LoginActivityTotals = {
    users: rows.length,
    signIns: 0,
    signOuts: 0,
    otpsSent: 0,
    distinctIps,
  };
  for (const row of rows) {
    totals.signIns += row.signIns;
    totals.signOuts += row.signOuts;
    totals.otpsSent += row.otpsSent;
  }
  return totals;
}

const CELL = "padding: 8px; border: 1px solid #ddd;";
const NUM = `${CELL} text-align: center;`;

function renderRow(row: UserLoginActivityRow): string {
  return `
        <tr>
          <td style="${CELL}">${escapeEmailHtml(row.email)}</td>
          <td style="${NUM}">${row.distinctIps}</td>
          <td style="${NUM}">${row.signIns}</td>
          <td style="${NUM}">${row.signOuts}</td>
          <td style="${NUM}">${row.otpsSent}</td>
        </tr>`;
}

export function buildLoginActivityReportHtml(input: {
  dayKey: string;
  rows: UserLoginActivityRow[];
  totals: LoginActivityTotals;
}): string {
  const { dayKey, rows, totals } = input;
  const body =
    rows.length > 0
      ? rows.map(renderRow).join("")
      : `<tr><td colspan="5" style="${NUM} color: #666;">No sign-in activity recorded.</td></tr>`;
  return `
    <div style="max-width: 850px;">
      <h2 style="color: #007bff; border-bottom: 2px solid #007bff; padding-bottom: 8px;">Login Activity Daily Report</h2>
      <p><strong>Day (IST):</strong> ${dayKey}</p>
      <p><strong>Totals:</strong> ${totals.users} users, ${totals.distinctIps} distinct IPs, ${totals.signIns} sign-ins, ${totals.signOuts} sign-outs, ${totals.otpsSent} OTPs sent</p>
      <table style="width: 100%; border-collapse: collapse; margin-top: 16px;">
        <thead>
          <tr style="background-color: #f0f5fb; text-align: left;">
            <th style="${CELL}">User</th>
            <th style="${NUM}">Distinct IPs</th>
            <th style="${NUM}">Sign-ins</th>
            <th style="${NUM}">Sign-outs</th>
            <th style="${NUM}">OTPs sent</th>
          </tr>
        </thead>
        <tbody>${body}</tbody>
      </table>
    </div>
  `;
}
