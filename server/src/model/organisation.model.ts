import mongoose from "mongoose";

const organisationProfileSchema = new mongoose.Schema(
  {
    profileId: { type: String, default: null },
    organization_name: { type: String, default: null },
    website: { type: String, default: null },
    linkedIn: { type: String, default: null },
    instagram: { type: String, default: null },
    facebook: { type: String, default: null },
    companyLinkedin: { type: String, default: null },
    description: { type: String, default: null },
    industry: { type: String, default: null },
    companySize: { type: String, default: null },
    foundedIn: { type: String, default: null },
    headquarters: { type: String, default: null },
    bannerImage: { type: String, default: null },
    profilePicture: { type: String, default: null },
    primaryColor: { type: String, default: null },
    secondaryColor: { type: String, default: null },

    slug: { type: String, default: null, index: true },
    portalSlug: { type: String, default: null },
  },
  { _id: false }
);

const organisationSchema = new mongoose.Schema(
  {
    // Optional: left unset (not null) when there's no company name, so the
    // sparse unique index ignores it.
    organization_name: {
      type: String,
      unique: true,
      sparse: true,
    },
    slug: {
      type: String,
      default: null,
      trim: true,
      lowercase: true,
      unique: true,
      sparse: true,
    },
    previousSlugs: { type: [String], default: [], index: true },
    website: { type: String, default: null },
    linkedIn: { type: String, default: null },
    instagram: { type: String, default: null },
    facebook: { type: String, default: null },
    companyLinkedin: { type: String, default: null },
    description: { type: String, default: null },
    industry: { type: String, default: null },
    companySize: { type: String, default: null },
    foundedIn: { type: String, default: null },
    headquarters: { type: String, default: null },
    bannerImage: { type: String, default: null },
    profilePicture: { type: String, default: null },
    primaryColor: { type: String, default: null },
    secondaryColor: { type: String, default: null },
    organizationProfiles: {
      type: [organisationProfileSchema],
      default: [],
    },
    companyReferenceVersion: { type: Number, default: 0 },
    isSubscribed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const Organisation = mongoose.model("Organisation", organisationSchema);

export { Organisation };
