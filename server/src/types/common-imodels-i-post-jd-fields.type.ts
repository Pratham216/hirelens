export interface IpostJDFields {
  experience: Array<{
    question: string;
    importance: "Low" | "Medium" | "High";
  }>;
  education: Array<{
    question: string;
    importance: "Low" | "Medium" | "High";
  }>;
  technicalSkills: Array<{
    question: string;
    importance: "Low" | "Medium" | "High";
  }>;
  softSkills: Array<{
    question: string;
    importance: "Low" | "Medium" | "High";
  }>;
  JD: string;
}
