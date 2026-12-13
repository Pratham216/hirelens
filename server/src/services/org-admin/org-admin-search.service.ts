import {
  findAdminUserEmailsByIds,
  findHrsByNamePattern,
  findOrgNamesByIds,
  findUsersByEmailPattern,
} from "@queries/org-admin.queries";
import { findUserHrByUserId } from "@queries/user-hr.queries";

export async function searchAdminUsers(query: string, limit = 50) {
  const pattern = new RegExp(
    query.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
    "i"
  );
  const capped = Math.min(limit, 50);
  const [byEmail, byName] = await Promise.all([
    findUsersByEmailPattern(pattern, capped),
    findHrsByNamePattern(pattern, capped),
  ]);
  const merged = new Map<string, { userId: string; email: string | null }>();
  for (const row of byEmail) {
    merged.set(String(row._id), {
      userId: String(row._id),
      email: row.email as string,
    });
  }
  for (const row of byName) {
    const userId = String(row.userId);
    if (!merged.has(userId)) {
      merged.set(userId, { userId, email: null });
    }
  }
  const userIds = [...merged.keys()];
  const hrs = await Promise.all(userIds.map((id) => findUserHrByUserId(id)));
  const accounts = await findAdminUserEmailsByIds(userIds);
  const accountById = new Map(
    accounts.map((row) => [String(row._id), row as { email: string }])
  );
  const orgIds = [
    ...new Set(
      hrs.map((hr) => hr && String(hr.organisationId)).filter(Boolean)
    ),
  ];
  const orgDocs = await findOrgNamesByIds(orgIds);
  const nameByOrgId = new Map(
    orgDocs.map((doc) => [
      String(doc._id),
      (doc as { organization_name?: string }).organization_name ?? null,
    ])
  );
  return [...merged.values()].map((entry) => {
    const hr = hrs.find((row) => row && String(row.userId) === entry.userId);
    const orgId = hr ? String(hr.organisationId) : null;
    return {
      userId: entry.userId,
      email: accountById.get(entry.userId)?.email ?? entry.email,
      firstName: (hr?.firstName as string | undefined) ?? null,
      lastName: (hr?.lastName as string | undefined) ?? null,
      role: (hr?.role as string | undefined) ?? null,
      organisationId: orgId,
      organisationName: orgId ? (nameByOrgId.get(orgId) ?? null) : null,
    };
  });
}
