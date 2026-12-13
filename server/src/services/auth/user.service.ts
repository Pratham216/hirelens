import { findOrCreateOrganisationForRegistration } from "@queries/organisation.queries";
import {
  checkUserEmailExists,
  createRecruiterUser,
  findUserByEmailOrId,
  updateRecruiterUserById,
} from "@queries/user.queries";
import { createUserHrProfile } from "@queries/user-hr.queries";
import type { UserTypes } from "../../types/common-imodels-i-user.type";

import { enrichCompanyProfile } from "../hr-profile/enrich-company-profile.util";

export class UserService {
  private constructor() {}

  static emailExists(email: string): Promise<boolean> {
    return checkUserEmailExists(email);
  }

  static async saveUser(user: UserTypes) {
    const exists = await checkUserEmailExists(user.email);
    if (exists) {
      return null;
    }
    const newUser = await createRecruiterUser({
      email: user.email,
      password: user.password,
    });
    if (!newUser) {
      return null;
    }

    const organisation = await findOrCreateOrganisationForRegistration({
      organizationName: user.moreDetails?.organization_name,
      companyLinkedIn: user.companyLinkedIn,
    });

    if (user.companyLinkedIn && organisation._id) {
      await enrichCompanyProfile(
        organisation._id.toString(),
        user.companyLinkedIn
      );
    }

    await createUserHrProfile({
      userId: newUser._id,
      organisationId: organisation._id,
      firstName: user.firstName,
      lastName: user.lastName,
      phoneNumber: user.phoneNumber || null,
    });

    return newUser;
  }

  static async findUserByEmailOrId(emailOrId: string) {
    const user = await findUserByEmailOrId(emailOrId);
    return user ? user : null;
  }

  static updateUserById(id: string, update: Partial<UserTypes>) {
    return updateRecruiterUserById(id, update as Record<string, unknown>);
  }
}
