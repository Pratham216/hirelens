export interface FabricatedResumeParseLike {
  resume?: {
    About?: {
      Name?: string | null;
      Email?: string | null;
      Mobile?: string[] | string | null;
    } | null;
    WorkExperience?: Array<{
      Company?: string | null;
      Title?: string | null;
    }> | null;
    Education?: Array<{
      College?: string | null;
      Degree?: string | null;
    }> | null;
  };
}
