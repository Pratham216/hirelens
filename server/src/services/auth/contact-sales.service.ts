import { findUserLeanById } from "@queries/user.queries";
import { findUserHrWithOrgDocByUserId } from "@queries/user-hr.queries";
import { ADMIN_EMAIL } from "../../constants/admin-email.constants";
import { sendMail } from "../mail/mail-composer.util";
import { requireOtpCooldown } from "./auth-cooldown.service";
import {
  buildContactSalesDetails,
  buildContactSalesEmailBody,
} from "./user-information-contact.service";

const SALES_INBOX = ADMIN_EMAIL;

export async function sendContactSalesEmail(userId: string): Promise<string> {
  await requireOtpCooldown("contact-sales", userId);

  const user = await findUserLeanById(userId, "_id email");
  const userHr = await findUserHrWithOrgDocByUserId(userId);

  const userDetails = buildContactSalesDetails({
    userId: user?._id ?? userId,
    email: user?.email,
    userHr,
  });

  const emailBody = buildContactSalesEmailBody(userDetails);
  if (!SALES_INBOX) {
    return String(userDetails.id);
  }
  await sendMail({
    brand: "hirelens",
    toEmail: SALES_INBOX,
    subject: "Premium Limitation",
    contentHtml: emailBody,
  });
  return String(userDetails.id);
}
