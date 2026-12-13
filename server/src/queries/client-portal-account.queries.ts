import { User } from "../model/user.model";
import { UserHr } from "../model/user-hr.model";

export interface CompanyClientAccount {
  userId: string;
  email: string;
  passwordHash: string | null;
  profileNames: string[];
}

export async function findCompanyClientAccount(params: {
  organisationId: unknown;
  profileId: string;
  preferredEmail?: string | null;
}): Promise<CompanyClientAccount | null> {
  const hrs = await UserHr.find(
    {
      role: "client",
      organisationId: params.organisationId,
      clientProfileId: params.profileId,
    },
    "userId clientProfileName lastName"
  )
    .sort({ _id: 1 })
    .lean();
  if (hrs.length === 0) {
    return null;
  }
  const users = await User.find(
    { _id: { $in: hrs.map((hr) => hr.userId) } },
    "email password"
  ).lean();
  const usersById = new Map(users.map((user) => [String(user._id), user]));
  const accounts: CompanyClientAccount[] = [];
  for (const hr of hrs) {
    const user = usersById.get(String(hr.userId));
    if (typeof user?.email === "string" && user.email) {
      accounts.push({
        userId: String(user._id),
        email: user.email,
        passwordHash: typeof user.password === "string" ? user.password : null,
        profileNames: [hr.clientProfileName, hr.lastName].filter(
          (name): name is string => typeof name === "string" && name !== ""
        ),
      });
    }
  }
  const preferred = params.preferredEmail?.trim().toLowerCase();
  return (
    accounts.find((account) => account.email.toLowerCase() === preferred) ??
    accounts[0] ??
    null
  );
}
