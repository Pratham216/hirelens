import mongoose from "mongoose";
import { CVGradingProfileSchema } from "./cv-grading-profile.schema";
import { CVGradingSkillSchema } from "./cv-grading-skill.schema";

export const CVGradingSchema = new mongoose.Schema(
  {
    profile_details: { type: CVGradingProfileSchema, required: false },
    experience: { type: [CVGradingSkillSchema], required: false },
    technicalSkills: { type: [CVGradingSkillSchema], required: false },
    education: { type: [CVGradingSkillSchema], required: false },
    softSkills: { type: [CVGradingSkillSchema], required: false },
  },
  { _id: false }
);

export interface CVGrading {
  profile_details: {
    name?: string;
    email?: string;
    contact?: string;
    dateOfBirth?: string;
    current_designation?: string;
    current_employer?: string;
    education_degree_and_field_name?: string;
    college?: string;
    technical_skill?: string[];
    summary?: string[];
  };
  experience: Array<{
    skill: string;
    priority: "Very Important" | "Important" | "Good to Have";
    criteria: "Exceeds" | "Meets" | "Partial" | "Does Not Meet";
    description?: string;
    detailed_evidence?: string;
    tailored_actionable?: string[];
    task_action_result?: string[];
    missing_elements?: string[];
  }>;
  technicalSkills: Array<{
    skill: string;
    priority: "Very Important" | "Important" | "Good to Have";
    criteria: "Exceeds" | "Meets" | "Partial" | "Does Not Meet";
    description?: string;
    detailed_evidence?: string;
    tailored_actionable?: string[];
    task_action_result?: string[];
    missing_elements?: string[];
  }>;
  education: Array<{
    skill: string;
    priority: "Very Important" | "Important" | "Good to Have";
    criteria: "Exceeds" | "Meets" | "Partial" | "Does Not Meet";
    description?: string;
    detailed_evidence?: string;
    tailored_actionable?: string[];
    task_action_result?: string[];
    missing_elements?: string[];
  }>;
  softSkills: Array<{
    skill: string;
    priority: "Very Important" | "Important" | "Good to Have";
    criteria: "Exceeds" | "Meets" | "Partial" | "Does Not Meet";
    description?: string;
    detailed_evidence?: string;
    tailored_actionable?: string[];
    task_action_result?: string[];
    missing_elements?: string[];
  }>;
}
