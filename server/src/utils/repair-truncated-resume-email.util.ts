const TRUNCATED_PROVIDER_DOMAIN_REPAIRS: Record<string, string> = {
  gmail: "gmail.com",
  "gmail.co": "gmail.com",
  googlemail: "googlemail.com",
  "googlemail.co": "googlemail.com",
  yahoo: "yahoo.com",
  "yahoo.co": "yahoo.com",
  hotmail: "hotmail.com",
  "hotmail.co": "hotmail.com",
  outlook: "outlook.com",
  "outlook.co": "outlook.com",
  live: "live.com",
  "live.co": "live.com",
  icloud: "icloud.com",
  "icloud.co": "icloud.com",
  protonmail: "protonmail.com",
  "protonmail.co": "protonmail.com",
  rediffmail: "rediffmail.com",
  "rediffmail.co": "rediffmail.com",
};

export function repairTruncatedResumeEmail(email: string): string {
  const trimmed = email.trim();
  if (!trimmed.includes("@")) {
    return trimmed;
  }

  const at = trimmed.lastIndexOf("@");
  const local = trimmed.slice(0, at);
  const domain = trimmed.slice(at + 1).toLowerCase();
  const repairedDomain = TRUNCATED_PROVIDER_DOMAIN_REPAIRS[domain];

  if (!repairedDomain) {
    return trimmed;
  }

  return `${local}@${repairedDomain}`.toLowerCase();
}
