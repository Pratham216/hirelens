import { saveDocument } from "@queries/cross-model/transactions.queries";
import { revokeUserSessions } from "@queries/user.queries";
import { StatusCodes } from "../../constants/status-codes";
import { invalidateCachedAuthUser } from "../../utils/auth-user-cache.util";
import { hashPassword } from "../../utils/password.util";
import {
  requireUserByEmail,
  verifyUserPassword,
} from "./session-lookup.service";

async function updatePasswordAndRevokeSessions(
  user: Awaited<ReturnType<typeof requireUserByEmail>>,
  password: string
): Promise<void> {
  user.password = await hashPassword(password);
  await saveDocument(user);
  await revokeUserSessions(user._id);
  await invalidateCachedAuthUser(String(user._id));
}

export interface PasswordChangeFailure {
  failure: { status: number; message: string };
}

export async function changeUserPassword(input: {
  userId: string;
  oldPassword: string;
  password: string;
  cPassword: string;
}): Promise<{ ok: true } | PasswordChangeFailure> {
  if (input.password !== input.cPassword) {
    return {
      failure: {
        status: StatusCodes.BAD_REQUEST,
        message: "New Passwords do not match",
      },
    };
  }
  const user = await requireUserByEmail(input.userId);
  if (!(await verifyUserPassword(user, input.oldPassword))) {
    return {
      failure: {
        status: StatusCodes.BAD_REQUEST,
        message: "Invalid old password",
      },
    };
  }
  await updatePasswordAndRevokeSessions(user, input.password);
  return { ok: true };
}

export async function resetUserPassword(input: {
  email: string;
  password: string;
  cpassword: string;
}): Promise<{ ok: true } | PasswordChangeFailure> {
  if (input.password !== input.cpassword) {
    return {
      failure: {
        status: StatusCodes.BAD_REQUEST,
        message: "Passwords do not match",
      },
    };
  }
  const user = await requireUserByEmail(input.email);
  await updatePasswordAndRevokeSessions(user, input.password);
  return { ok: true };
}
