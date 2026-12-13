import mongoose from "mongoose";
import {
  LOGIN_EVENT_TYPES,
  LOGIN_METHODS,
} from "../constants/login-activity.constants";

const loginEventSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    email: { type: String, default: "" },
    type: { type: String, enum: LOGIN_EVENT_TYPES, required: true },
    method: { type: String, enum: [...LOGIN_METHODS, null], default: null },
    ip: { type: String, default: "" },
    userAgent: { type: String, default: "" },
    deviceId: { type: String, default: "" },
    sessionId: { type: String, default: "" },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

loginEventSchema.index({ userId: 1, createdAt: -1 });
loginEventSchema.index({ createdAt: -1 });
loginEventSchema.index({ userId: 1, sessionId: 1 });

const LoginEvent = mongoose.model(
  "LoginEvent",
  loginEventSchema,
  "login_events"
);

export { LoginEvent };
