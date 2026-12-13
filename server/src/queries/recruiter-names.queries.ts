import { formatRecruiterName } from "@utils/format-recruiter-name.util";
import type { Types } from "mongoose";
import { findRecruiterEmailsByIds } from "./user.queries";
import { findUserHrNamesByUserIds } from "./user-hr.queries";

export async function buildRecruiterNameByUserId(
  recruiterUserIds: Types.ObjectId[]
): Promise<Map<string, string>> {
  const [userHrs, users] = await Promise.all([
    findUserHrNamesByUserIds(recruiterUserIds),
    findRecruiterEmailsByIds(recruiterUserIds),
  ]);

  const emailPrefixById = new Map(
    users.map((u) => [
      u._id.toString(),
      (typeof u.email === "string" ? u.email.split("@")[0] : "") || "",
    ])
  );

  const nameByUserId = new Map<string, string>();
  for (const hr of userHrs) {
    const id = hr.userId?.toString();
    if (!id) {
      continue;
    }
    const fullName = formatRecruiterName(hr);
    nameByUserId.set(id, fullName || emailPrefixById.get(id) || "Unknown");
  }

  for (const [id, prefix] of emailPrefixById) {
    if (!nameByUserId.has(id) && prefix) {
      nameByUserId.set(id, prefix);
    }
  }

  return nameByUserId;
}
