import type mongoose from "mongoose";

export interface DomainUser {
  _id: mongoose.Types.ObjectId;
  email?: string;
}
