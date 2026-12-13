import mongoose from "mongoose";

const candidateSchema = new mongoose.Schema(
  {
    docid: {
      type: String,
      unique: true,
      required: true,
      index: true,
    },
    raw_data: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    first_name: { type: String },
    last_name: { type: String },
    full_name: { type: String },
    headline: { type: String },
    summary: { type: String },
    location: { type: String },
    location_coordinates: {
      lat: { type: Number },
      lng: { type: Number },
    },
    picture_url: { type: String },
    linkedin_slug: { type: String },
    gender: { type: String },
    estimated_age: { type: Number },
    total_experience_years: { type: Number },
    is_decision_maker: { type: Boolean },
    is_top_universities: { type: Boolean },
    followers_count: { type: Number },
    connections_count: { type: Number },
    expertise: { type: [String], default: [] },
    rejectReason: { type: [String], default: [] },
    uploadedFiles: [
      {
        name: { type: String, required: true },
        url: { type: String, required: true },
        contentType: { type: String, required: true },
        uploadedAt: { type: Date, default: Date.now },
        uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "UserHr" },
        uploadedByName: { type: String },
      },
    ],

    languages: [
      {
        language: { type: String },
        proficiency: { type: String },
      },
    ],

    contact: {
      personal_emails: { type: [String], default: [] },
      business_emails: { type: [String], default: [] },
      phone_numbers: { type: [String], default: [] },
      phone_types: { type: [String], default: [] },
      has_emails: { type: Boolean, default: false },
      has_phone_numbers: { type: Boolean, default: false },
      email_reveal_attempted: { type: Boolean, default: false },
      phone_reveal_attempted: { type: Boolean, default: false },
    },

    experiences: [
      {
        company: { type: String },
        company_domain: { type: String },
        company_linkedin: { type: String },
        company_size: { type: String },
        is_startup: { type: Boolean },
        founded_in: { type: Number },
        title: { type: String },
        start_date: { type: String },
        end_date: { type: String },
        is_current: { type: Boolean },
        description: { type: String },
        location: { type: String },
        duration_years: { type: Number },
      },
    ],

    education: [
      {
        school: { type: String },
        degree: { type: String },
        major: { type: String },
        specialization: { type: String },
        linkedin_url: { type: String },
        start_date: { type: String },
        end_date: { type: String },
      },
    ],

    ai_insights: {
      overall_summary: { type: String },
      query_insights: [
        {
          subquery: { type: String },
          priority: { type: String },
          match_level: { type: String },
          short_rationale: { type: String },
          rationale: { type: String },
          short_quotes: { type: [String] },
        },
      ],
    },
    match_score: { type: Number },

    requirement_alignment: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true }
);

candidateSchema.index({ first_name: 1, last_name: 1 });
candidateSchema.index({ location: 1 });
candidateSchema.index({ expertise: 1 });

const Candidate = mongoose.model(
  "Candidate",
  candidateSchema,
  "candidate_pool"
);

export { Candidate };
