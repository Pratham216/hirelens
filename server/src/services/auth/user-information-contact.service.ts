import { escapeEmailHtml } from "../../utils/escape-html.util";

export function buildContactSalesDetails(args: {
  userId: unknown;
  email?: string;
  userHr?: {
    firstName?: unknown;
    lastName?: unknown;
    organisationId?: unknown;
  } | null;
}) {
  const rawFirstName = args.userHr?.firstName;
  const rawLastName = args.userHr?.lastName;
  const firstName = typeof rawFirstName === "string" ? rawFirstName.trim() : "";
  const lastName = typeof rawLastName === "string" ? rawLastName.trim() : "";
  const fullName = `${firstName} ${lastName}`.trim();
  const orgRef = args.userHr?.organisationId;
  const orgRecord = orgRef && typeof orgRef === "object" ? orgRef : null;
  const orgName =
    orgRecord &&
    "organization_name" in orgRecord &&
    typeof orgRecord.organization_name === "string"
      ? orgRecord.organization_name
      : "";
  const isSubscribed =
    orgRecord &&
    "isSubscribed" in orgRecord &&
    typeof orgRecord.isSubscribed === "boolean"
      ? orgRecord.isSubscribed
      : undefined;
  return {
    id: args.userId,
    email: args.email,
    name: fullName || args.email?.split("@")[0] || "",
    organization: orgName || "",
    isSubscribed,
  };
}

export function buildContactSalesEmailBody(details: {
  id: unknown;
  email?: string;
  name: string;
  organization: string;
  isSubscribed?: boolean;
}): string {
  return `
            <h3>Premium Feature Access Attempt</h3>
            <p>The following user tried to access a premium feature but does not have a premium subscription:</p>
            <ul>
                <li><strong>User ID:</strong> ${escapeEmailHtml(String(details.id))}</li>
                <li><strong>Email:</strong> ${escapeEmailHtml(details.email ?? null)}</li>
                <li><strong>Name:</strong> ${escapeEmailHtml(details.name)}</li>
                <li><strong>Organization:</strong> ${escapeEmailHtml(details.organization)}</li>
                <li><strong>Is Subscribed:</strong> ${escapeEmailHtml(String(details.isSubscribed))}</li>
            </ul>
            <p>Please reach out to the user if needed.</p>
        `;
}
