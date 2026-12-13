export function formatRecruiterName(hr: {
  firstName?: string;
  lastName?: string;
}): string {
  return [hr.firstName, hr.lastName].filter(Boolean).join(" ").trim();
}
