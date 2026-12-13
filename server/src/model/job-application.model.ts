import mongoose from "mongoose";
import { CVGradingSchema } from "./schemas/cv-grading.schema";
import { ScreeningQuestionAnswerSchema } from "./schemas/screening-question-answer.schema";

const jobApplicationSchema = new mongoose.Schema(
  {
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "JobDescription",
      required: true,
    },
    candidateUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    organisationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organisation",
      default: null,
    },

    isBulkUploadApplication: {
      type: Boolean,
      default: false,
    },
    appliedViaLink: {
      type: Boolean,
      default: false,
    },

    privacyPolicyAcceptedAt: {
      type: Date,
      default: null,
    },

    pendingProviderScenarioId: {
      type: String,
      default: null,
    },

    backgroundCvProcessingClaim: {
      status: {
        type: String,
        enum: ["claimed", "finished", "failed"],
        default: undefined,
      },
      ownerToken: {
        type: String,
        default: undefined,
      },
      claimedAt: {
        type: Date,
        default: undefined,
      },
      finishedAt: {
        type: Date,
        default: undefined,
      },
    },

    firstName: {
      type: String,
    },
    middleName: {
      type: String,
    },
    lastName: {
      type: String,
    },
    email: {
      type: String,
      index: true,
    },

    emailLower: {
      type: String,
      required: false,
      default: undefined,
    },
    phoneNumber: {
      type: String,
    },

    linkedin: {
      type: String,
      default: null,
    },
    gender: {
      type: String,
      enum: ["Male", "Female", "Other", "Others"],
    },
    dateOfBirth: {
      type: String,
    },

    currentDesignation: {
      type: String,
    },
    currentEmployer: {
      type: String,
    },
    technicalSkill: {
      type: [String],
    },
    yearsOfExperience: {
      type: Number,
    },
    monthsOfExperience: {
      type: Number,
    },

    experienceMonths: {
      type: Number,
      default: null,
    },

    currentLocation: {
      type: String,
    },
    currentSalary: {
      type: String,
    },
    expectedSalary: {
      type: String,
    },
    currentSalaryNumeric: {
      type: Number,
      default: 0,
    },
    expectedSalaryNumeric: {
      type: Number,
      default: 0,
    },
    willingToWorkInPlace: {
      type: String,
    },
    expectedJoiningDays: {
      type: String,
    },
    workEnvironment: {
      type: String,
    },

    skills: {
      type: [String],
    },
    experienceDetails: {
      type: String,
    },
    educationalDetails: {
      type: String,
    },

    resume: {
      type: String,
    },
    attachment: {
      type: String,
    },
    uploadedFiles: {
      type: [
        {
          name: { type: String, required: true },
          url: { type: String, required: true },
          contentType: { type: String, required: true },
          uploadedAt: { type: Date, default: Date.now },
          uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "UserHr",
          },
          uploadedByName: { type: String },
        },
      ],
      default: [],
    },
    resumeParsedData: {
      type: Object,
      default: {},
    },

    screeningQuestions: {
      type: [ScreeningQuestionAnswerSchema],
      default: [],
    },

    /** Fields HR corrected by hand (name, email, phone, linkedin, experience, skills). */
    hrEditedFields: {
      type: [String],
      default: undefined,
    },
    /** AI-suggested interview questions, generated on request by HR. */
    interviewQuestions: {
      type: Object,
      default: undefined,
    },
    hrEditedAt: {
      type: Date,
    },
    hrEditedBy: {
      type: String,
    },
    cvGrading: {
      type: CVGradingSchema,
      default: undefined,
    },

    screeningScore: {
      type: Number,
      default: 0,
    },

    stage: {
      type: String,
      default: "Sourced",
      enum: [
        "Shortlisted",
        "Sourced",
        "Interview",
        "Maybe",
        "Did Not Pick",
        "Phone Screened",
        "Assessment Phase",
        "Interview Phase",
        "Offer Made",
        "Offer Accepted",
        "Rejected",
        "Resume Reject",
        "Screening Reject",
        "Hired",
        "Joined",
        "Internal Interview Q",
        "Client Review",
        "Client Interview",
        "Quit",
        "Offer Sent",
      ],
    },
    stageHistory: {
      type: [String],
      default: ["Sourced"],
    },
    rejectReason: {
      type: [String],
      default: [],
    },
    stage_duration: {
      type: Number,
      default: 0,
    },

    aiInterviewEnabled: {
      type: Boolean,
      default: false,
    },
    aiInterviewReminderCount: {
      type: Number,
      default: 0,
      min: 0,
      max: 3,
    },
    aiInterviewReminderLastSentAt: {
      type: Date,
      default: null,
    },
    aiInterviewPendingLink: {
      type: String,
      default: null,
    },
    aiInterviewSummary: {
      type: Number,
      default: null,
    },
    aiInterviewDetails: {
      type: Object,
      default: null,
    },
    isOpened: {
      type: Boolean,
      default: false,
    },
    sourcedFrom: {
      type: String,
      default: null,
    },
    isImported: {
      type: Boolean,
      default: false,
    },
    needsManualReview: {
      type: Boolean,
      default: false,
    },
    manualReviewReason: {
      type: String,
      default: null,
    },

    comments: {
      type: [
        {
          text: { type: String, required: true },
          timestamp: { type: String, required: true },
          hrUserId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "UserHr",
          },
          hrUserName: { type: String },

          authorType: {
            type: String,
            enum: ["recruiter", "interviewer"],
          },
        },
      ],
      default: [],
    },
  },
  { timestamps: true }
);

jobApplicationSchema.index({ jobId: 1 });
jobApplicationSchema.index({ jobId: 1, createdAt: -1 });
jobApplicationSchema.index({ jobId: 1, stage: 1, createdAt: -1 });
jobApplicationSchema.index({ jobId: 1, email: 1 });
jobApplicationSchema.index({ jobId: 1, email: 1, createdAt: -1 });

jobApplicationSchema.index(
  { jobId: 1, email: 1 },
  {
    unique: true,
    partialFilterExpression: { email: { $type: "string" } },
    name: "unique_job_email",
  }
);

jobApplicationSchema.index(
  { jobId: 1, emailLower: 1 },
  {
    name: "job_email_lower",
  }
);
jobApplicationSchema.index(
  { jobId: 1, emailLower: 1, createdAt: -1 },
  { name: "job_email_lower_created" }
);
jobApplicationSchema.index({ candidateUserId: 1 });
jobApplicationSchema.index({ candidateUserId: 1, createdAt: -1 });
jobApplicationSchema.index({ emailLower: 1 });
jobApplicationSchema.index({ firstName: 1 });
jobApplicationSchema.index({ lastName: 1 });
jobApplicationSchema.index({ jobId: 1, screeningScore: 1 });
jobApplicationSchema.index({ organisationId: 1 });
jobApplicationSchema.index({ stage: 1 });
jobApplicationSchema.index({ createdAt: -1 });
jobApplicationSchema.index({ jobId: 1, isOpened: 1, createdAt: -1 });
jobApplicationSchema.index({ jobId: 1, currentLocation: 1 });
jobApplicationSchema.index({ jobId: 1, aiInterviewSummary: 1 });
jobApplicationSchema.index({ jobId: 1, currentSalaryNumeric: 1 });
jobApplicationSchema.index({ jobId: 1, expectedSalaryNumeric: 1 });
jobApplicationSchema.index({
  jobId: 1,
  isBulkUploadApplication: 1,
  isImported: 1,
  sourcedFrom: 1,
});

const JobApplication = mongoose.model("JobApplication", jobApplicationSchema);

export { JobApplication };
