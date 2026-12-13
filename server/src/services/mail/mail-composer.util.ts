import { escapeEmailHtml } from "../../utils/escape-html.util";
import {
  type EmailBrand,
  emailService,
} from "../external/adapters/email-external.adapter";
import type { EmailSendReceipt } from "../external/schemas/email.schema";

export function composeEmailDocument(
  title: string,
  contentHtml: string
): string {
  const safeTitle = escapeEmailHtml(title);
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${safeTitle}</title>
  </head>
  <body style="font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f3f4f6;">
    <div style="max-width: 1100px; margin: 0 auto;">
${contentHtml}
    </div>
  </body>
</html>`;
}

export interface SendMailOptions {
  brand: EmailBrand;
  toEmail: string;
  subject: string;
  contentHtml: string;
  title?: string;
}

export function sendMail(options: SendMailOptions): Promise<EmailSendReceipt> {
  const { brand, toEmail, subject, contentHtml, title } = options;
  return emailService.send(
    brand,
    toEmail,
    subject,
    composeEmailDocument(title ?? subject, contentHtml)
  );
}
