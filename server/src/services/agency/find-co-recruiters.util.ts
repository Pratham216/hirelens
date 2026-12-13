import { buildRecruiterNameByUserId } from "@queries/recruiter-names.queries";
import { findRecruiterEmailsByIds } from "@queries/user.queries";
import { findUserHrRolesByUserIds } from "@queries/user-hr.queries";
import { findOrganisationTeammateUserIds } from "@services/organisation/find-organisation-teammate-user-ids.service";
import type { Types } from "mongoose";

export interface CoRecruiterRow {
  _id: string;
  email: string;
  name: string;
  role: string;
}

export async function findCoRecruitersForUser(
  callerId: string
): Promise<CoRecruiterRow[]> {
  const teammateIds = await findOrganisationTeammateUserIds(callerId);
  const peerUsers = await findRecruiterEmailsByIds(
    teammateIds.filter((id) => id.toString() !== callerId)
  );
  const peers = peerUsers.filter((r) => r._id.toString() !== callerId);
  const peerIds = peers.map((r) => r._id as Types.ObjectId);

  const [nameByUserId, userHrs] = await Promise.all([
    buildRecruiterNameByUserId(peerIds),
    findUserHrRolesByUserIds(peerIds),
  ]);

  const roleByUserId = new Map(
    userHrs.map((hr) => [hr.userId.toString(), hr.role || "recruiter"])
  );

  return peers
    .map((r) => {
      const id = r._id.toString();
      const role = roleByUserId.get(id) || "recruiter";
      return {
        _id: id,
        email: r.email || "",
        name: nameByUserId.get(id) || r.email?.split("@")[0] || id.slice(0, 8),
        role,
      };
    })
    .filter((r) => r.role !== "client");
}
