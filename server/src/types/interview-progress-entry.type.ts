export interface ProgressEntry {
  percent: number;
  status: string;
  canceled?: boolean;
  scenarioId?: string;
  userId?: string;
}
