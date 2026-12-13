export interface JobQueryFacets {
  facets?: {
    hiringStages?: { _id: string; count: number }[];
    locations?: { _id: string; count: number }[];
    types?: { _id: string; count: number }[];
  };
  filteredFacets?: {
    hiringStages?: { _id: string; count: number }[];
    types?: { _id: string; count: number }[];
  };
  meta?: { total?: number; totalPages?: number };
}
