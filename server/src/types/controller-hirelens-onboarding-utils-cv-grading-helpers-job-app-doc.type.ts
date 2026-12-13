export interface JobAppDoc {
  _id: { toString(): string };
  save(): Promise<unknown>;
  screeningScore?: number;
  currentDesignation?: string | null;
  currentEmployer?: string | null;
  technicalSkill?: string[];
  cvGrading?: Record<string, unknown> | null;
  resumeParsedData?: Record<string, unknown>;
  stage?: string | null;
  resume?: string | null;
}
