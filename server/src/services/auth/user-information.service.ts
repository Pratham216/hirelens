import { countPostedJobsByAuthor } from "@queries/job-description.queries";
import { findUserHrWithOrgDocByUserId } from "@queries/user-hr.queries";
import { z } from "zod";
import { readClientCompanySlug } from "../../utils/company-slug.util";
import { findUserPublicAcrossBrands } from "./session-lookup.service";
import {
  type HrInfoInput,
  type HrProfileInput,
  summarizeOrganisation,
} from "./user-information-payload.service";
import {
  AccessTokenVerificationError,
  decodeAccessToken,
  enforceSessionNotReplaced,
} from "./verify-access-token.util";

interface HrUserDoc {
  firstName: string;
  lastName: string;
  role?: string;
  clientProfileName?: string | null;
  clientProfileId?: string | null;
  organisationId?: unknown;
}

async function resolveHrInformation(
  user: unknown,
  userHr: HrUserDoc,
  tokenSessionId: string | undefined
): Promise<UserInformationResult> {
  const parsedSession = hrSessionFieldsSchema.safeParse(user);
  if (!parsedSession.success) {
    return { kind: "guest" };
  }
  const sessionUser = parsedSession.data;
  const sessionError = enforceSessionNotReplaced({
    isHireLensUser: true,
    email: sessionUser.email,
    activeSessionId: sessionUser.active_session_id ?? null,
    tokenSessionId,
  });
  if (sessionError) {
    return { kind: "guest" };
  }
  const jdsUploaded = await countPostedJobsByAuthor(sessionUser._id);
  return {
    kind: "hr",
    user: { _id: sessionUser._id, email: sessionUser.email },
    userHr: {
      firstName: userHr.firstName,
      lastName: userHr.lastName,
      role: userHr.role,
      clientProfileName: userHr.clientProfileName,
      clientCompanySlug:
        userHr.role === "client"
          ? readClientCompanySlug(
              userHr.organisationId,
              userHr.clientProfileId,
              userHr.clientProfileName
            )
          : null,
      organisationId: summarizeOrganisation(userHr.organisationId),
    },
    jdsUploaded,
  };
}

const hrSessionFieldsSchema = z.looseObject({
  _id: z.unknown(),
  email: z.string().optional(),
  active_session_id: z.string().nullable().optional(),
});


export type UserInformationResult =
  | { kind: "guest" }
  | {
      kind: "hr";
      user: HrInfoInput;
      userHr: HrProfileInput;
      jdsUploaded: number;
    };

export async function resolveUserInformation(
  accessToken: string | undefined
): Promise<UserInformationResult> {
  if (!accessToken) {
    return { kind: "guest" };
  }
  const decodedToken = decodeAccessToken(accessToken);
  if (decodedToken instanceof AccessTokenVerificationError) {
    return { kind: "guest" };
  }
  const { user } = await findUserPublicAcrossBrands(decodedToken?._id);
  if (!user) {
    return { kind: "guest" };
  }
  const userHr = await findUserHrWithOrgDocByUserId(user?._id);
  if (userHr) {
    return resolveHrInformation(user, userHr, decodedToken.session_id);
  }
  return { kind: "guest" };
}
