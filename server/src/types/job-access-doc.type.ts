export interface JobAccessDoc {
  added_by?: { toString(): string } | string | null;
  organisationId?: { toString(): string } | string | null;
  organizationProfileId?: string | null;
  organizationProfileIndex?: number | null;
  organizationProfileName?: string | null;
}
