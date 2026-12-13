import { escapeEmailHtml } from "../../utils/escape-html.util";

export function buildOtpEmailContent(options: {
  otp: number;
  subject: string;
  firstName?: string;
}): string {
  const { otp, subject, firstName } = options;
  const greetingName =
    typeof firstName === "string" && firstName.trim().length > 0
      ? escapeEmailHtml(firstName)
      : "";
  const greetingLine =
    greetingName.length > 0 ? `<p>Dear ${greetingName},</p>` : "<p>Hello,</p>";
  const supportEmail = "";
  return `
    <style>
      .otp-container {
        max-width: 600px;
        margin: 0 auto;
        padding: 20px;
        text-align: center;
      }
      .otp-message {
        font-size: 18px;
        font-weight: bold;
        margin-bottom: 20px;
      }
      .otp-body {
        font-size: 16px;
        margin-bottom: 20px;
      }
      .otp-support {
        font-size: 14px;
        color: #999999;
        margin-top: 20px;
      }
      .otp-highlight {
        font-weight: bold;
      }
    </style>
    <div class="otp-container">
      <div>
        <a href="https://glamis.in/">
          <svg width="30" height="37" viewBox="0 0 30 37" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2 27V10.5M2 27L15 34.5L28.5 26.5M2 27L28.5 10.5M2 10.5L15 2.5L28.5 10.5M2 10.5L28.5 26.5M28.5 10.5V26.5" stroke="#0157D5" strokeWidth="3"></path></svg>
        </a>
      </div>
      <div class="otp-body">
        <p class="otp-message">${escapeEmailHtml(subject)}</p>
        ${greetingLine}
        <p>Here is your OTP for the HireLens platform. Please use the following OTP (One-Time Password) to proceed further:</p>
        <h2 class="otp-highlight">${otp}</h2>
        <p>This OTP is valid for 5 minutes. If you did not request this verification, please disregard this email.</p>
      </div>
      <div class="otp-support">
        <p>If you have any questions or need assistance, please feel free to reach out to us at <a href="mailto:${supportEmail}">${supportEmail}</a>. We are here to help!</p>
      </div>
    </div>
  `;
}
