export interface ResumeParsingJobData {
  taskId: string;
  fileUrl: string;
  userId?: string;

  parserFlow?: "whitetable" | "pratham";
}
