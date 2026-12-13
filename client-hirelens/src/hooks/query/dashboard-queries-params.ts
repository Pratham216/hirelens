export interface StageCandidatesQueryParams {
  viewType: "shortlisted";
  stages: string;
  page: number;
  limit: number;
  search: string;
  companies: string;
  locations: string;
  favoritesOnly: boolean;
}
