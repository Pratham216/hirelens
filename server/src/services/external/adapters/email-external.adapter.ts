import axios from "axios";
import { BREVO_EMAIL_API_URL } from "../../../constants/services-api-urls.constants";
import { isLocalEnv } from "../../../utils/app-env";
import { getEnv } from "../../../utils/runtime-config.util";

import { registerExternalService } from "../external-service-registry.service";
import type { EmailSendReceipt } from "../schemas/email.schema";
import { emailSendReceiptSchema } from "../schemas/email.schema";
import { HttpExternalService } from "./http-external-service.service";

export type EmailBrand = "hirelens";

const DEFAULT_SENDER_BY_BRAND: Record<
  EmailBrand,
  { email: string; name: string }
> = {
  hirelens: { email: "noreply@hirelens.com", name: "HireLens" },
};

/** The sender must be a verified sender (or domain) in the Brevo account. */
function resolveSender(brand: EmailBrand): { email: string; name: string } {
  const fallback = DEFAULT_SENDER_BY_BRAND[brand];
  return {
    email: getEnv("BREVO_SENDER_EMAIL") ?? fallback.email,
    name: getEnv("BREVO_SENDER_NAME") ?? fallback.name,
  };
}

class EmailExternalService extends HttpExternalService {
  constructor() {
    super("email", { timeoutMs: 30_000, maxAttempts: 1 });
  }

  isConfigured(): boolean {
    return Boolean(getEnv("BREVO_API_KEY"));
  }

  protected getHeaders(): Record<string, string> {
    return {
      accept: "application/json",
      "content-type": "application/json",
      "api-key": getEnv("BREVO_API_KEY") ?? "",
    };
  }

  send(
    brand: EmailBrand,
    toEmail: string,
    subject: string,
    body: string
  ): Promise<EmailSendReceipt> {
    if (isLocalEnv && getEnv("ALLOW_REAL_EMAIL_IN_LOCAL") !== "1") {
      return Promise.resolve(
        emailSendReceiptSchema.parse({ stubbed: true, to: toEmail, subject })
      );
    }
    return this.run(
      { operation: `send:${brand}`, useBreaker: false },
      async (signal) => {
        const response = await axios.post(
          BREVO_EMAIL_API_URL,
          {
            sender: resolveSender(brand),
            to: [{ email: toEmail, name: toEmail.split("@")[0] }],
            subject,
            htmlContent: body,
          },
          { headers: this.getHeaders(), timeout: 30_000, signal }
        );
        return emailSendReceiptSchema.parse(response.data);
      }
    );
  }
}

export const emailService = new EmailExternalService();

registerExternalService(emailService);
