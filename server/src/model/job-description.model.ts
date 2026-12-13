import mongoose from "mongoose";
import { JDGradingSchema } from "./schemas/jd-grading.schema";
import { ScreeningQuestionSchema } from "./schemas/screening-question.schema";

const CriteriaQuestionSchema = new mongoose.Schema(
  {
    question: { type: String, required: true },
    importance: {
      type: String,
      enum: ["Very Important", "Important", "Good to Have"],
      required: true,
    },
  },
  { _id: false }
);

const jobDescriptionSchema = new mongoose.Schema(
  {
    job_code: {
      type: String,
      default: null,
      unique: true,
    },
    view_count: {
      type: Number,
      default: 0,
    },

    organisationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organisation",
      required: true,
    },
    organizationProfileId: {
      type: String,
      default: null,
    },
    organizationProfileIndex: {
      type: Number,
      default: 0,
    },
    organizationProfileName: {
      type: String,
      default: null,
    },
    added_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserHr",
      required: true,
    },

    job_title: {
      type: String,
      required: true,
    },
    job_description: {
      type: String,
      default: null,
    },
    job_descp_file: {
      type: String,
      default: null,
    },

    min_experience: {
      type: String,
      required: true,
    },
    max_experience: {
      type: String,
      default: null,
    },
    experience_param: {
      type: String,
      default: null,
    },

    min_salary_range: {
      type: String,
      default: null,
    },
    max_salary_range: {
      type: String,
      default: null,
    },
    salary_param: {
      type: String,
      default: null,
    },
    should_salary_visible: {
      type: Boolean,
      default: true,
    },

    job_location: {
      type: String,
      default: null,
    },
    job_type: {
      type: [String],
      enum: [
        "Full Time",
        "Part Time",
        "Remote",
        "Internship",
        "Hybrid",
        "On-Site",
      ],
      default: null,
    },

    jdGrading: {
      type: JDGradingSchema,
      default: {
        experience: [],
        technicalSkills: [],
        education: [],
        softSkills: [],
      },
    },
    total_marks: {
      type: Number,
      default: 0,
    },

    idealCandidateSummary: {
      type: String,
      default: "",
    },
    criteriaQuestions: {
      experience: {
        type: [CriteriaQuestionSchema],
        default: [],
      },
      education: {
        type: [CriteriaQuestionSchema],
        default: [],
      },
      technical: {
        type: [CriteriaQuestionSchema],
        default: [],
      },
      softskill: {
        type: [CriteriaQuestionSchema],
        default: [],
      },
    },

    screeningQuestions: {
      preDefined: {
        type: [String],
        required: true,
        default: [],
      },
      custom: {
        type: [ScreeningQuestionSchema],
        default: [],
      },
      skillWeightages: {
        communicationSkills: { type: Number, default: 25 },
        problemSolvingApproach: { type: Number, default: 25 },
        domainKnowledge: { type: Number, default: 25 },
        professionalBehavior: { type: Number, default: 25 },
      },
      languagePreference: {
        type: String,
        enum: ["only_english", "only_hindi", "both_hindi_english"],
        default: "only_english",
      },
      aiCustomQuestions: {
        type: [
          {
            question: { type: String, required: true },
            evaluationGoal: { type: String, required: true },
          },
        ],
        default: [],
      },
    },
    aiInterviewEnabled: {
      type: Boolean,
      default: false,
    },

    status: {
      type: String,
      enum: ["active", "closed", "drafted"],
      default: "active",
    },
    draft: {
      inputData: { type: mongoose.Schema.Types.Mixed, default: undefined },
      generatedJD: { type: mongoose.Schema.Types.Mixed, default: undefined },
      plainTextJD: { type: String, default: undefined },
      tags: { type: [String], default: undefined },
      version: { type: Number, default: undefined },
      processedCriteriaData: {
        type: mongoose.Schema.Types.Mixed,
        default: undefined,
      },
      processedJDUploadData: {
        type: mongoose.Schema.Types.Mixed,
        default: undefined,
      },
    },
    applied_applications: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "JobApplication",
      default: [],
    },
    transferredTo: {
      type: [
        {
          userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
          email: { type: String, required: true },
          name: { type: String, required: true },
          count: { type: Number, required: true },
          transferredAt: { type: Date, default: Date.now },
        },
      ],
      default: undefined,
    },
    transferredBy: {
      type: {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        email: { type: String, required: true },
        name: { type: String, required: true },
        transferredAt: { type: Date, default: Date.now },
      },
      default: undefined,
    },
  },
  { timestamps: true }
);

jobDescriptionSchema.index({ organisationId: 1 });
jobDescriptionSchema.index({ added_by: 1 });
jobDescriptionSchema.index({ status: 1 });

const JobDescription = mongoose.model("JobDescription", jobDescriptionSchema);

export { JobDescription };
