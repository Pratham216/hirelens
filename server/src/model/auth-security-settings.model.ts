import mongoose from "mongoose";
import { DEFAULT_DAILY_SIGN_IN_FLAG_THRESHOLD } from "../constants/login-activity.constants";

const authSecuritySettingsSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: "default" },
    dailySignInFlagThreshold: {
      type: Number,
      required: true,
      min: 1,
      default: DEFAULT_DAILY_SIGN_IN_FLAG_THRESHOLD,
    },
  },
  { timestamps: true }
);

const AuthSecuritySettings = mongoose.model(
  "AuthSecuritySettings",
  authSecuritySettingsSchema,
  "auth_security_settings"
);

export { AuthSecuritySettings };
