
export interface UserData {
  name?: string;
  username?: string;
  email?: string;
  organization?: string;
  clientProfileName?: string | null;
  clientCompanySlug?: string | null;
  clientAgencySlug?: string | null;
  role?: string;
  isSubscribed?: boolean;
  jdsUploaded?: number;
  [key: string]: unknown;
}
