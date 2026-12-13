import mongoose from "mongoose";

const userLoginStatsSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      unique: true,
    },
    email: { type: String, default: "" },
    signIns: { type: Number, default: 0 },
    signOuts: { type: Number, default: 0 },
    otpsSent: { type: Number, default: 0 },
    lastSignInAt: { type: Date, default: null },
    lastSignInIp: { type: String, default: null },
    lastFlaggedDay: { type: String, default: null },
  },
  { timestamps: true }
);

const UserLoginStats = mongoose.model(
  "UserLoginStats",
  userLoginStatsSchema,
  "user_login_stats"
);

export { UserLoginStats };
