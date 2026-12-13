import mongoose from "mongoose";

export const CVGradingProfileSchema = new mongoose.Schema(
  {
    name: { type: String },
    email: { type: String },
    contact: { type: String },
    dateOfBirth: { type: String },
    current_designation: { type: String },
    current_employer: { type: String },
    education_degree_and_field_name: { type: String },
    college: { type: String },
    technical_skill: { type: [String] },
    summary: { type: [String] },
  },
  { _id: false }
);
