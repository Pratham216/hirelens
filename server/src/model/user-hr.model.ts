import mongoose from "mongoose";

const userHrSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  organisationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Organisation",
    required: true,
  },
  firstName: {
    type: String,
    required: true,
  },
  lastName: {
    type: String,
    default: "",
  },
  phoneNumber: {
    type: String,
  },
  role: {
    type: String,
    enum: ["admin", "recruiter", "viewer", "client"],
    default: "recruiter",
  },

  clientProfileId: {
    type: String,
    default: null,
  },
  clientProfileName: {
    type: String,
    default: null,
  },
  clientProfileIndex: {
    type: Number,
    default: null,
  },

  clientOrganisationIds: {
    type: [mongoose.Schema.Types.ObjectId],
    ref: "Organisation",
    default: [],
  },
  customSourcingOptions: {
    type: [String],
    default: [],
  },
});

const UserHr = mongoose.model("UserHr", userHrSchema);

export { UserHr };
