import { StatusCodes } from "../../constants/status-codes";
import type { UserTypes } from "../../types/common-imodels-i-user.type";
import { OtpService } from "./otp.service";
import { UserService } from "./user.service";

export interface RegisterFailure {
  failure: { status: number; message: string };
}

const emailExistsFailure = (): RegisterFailure => ({
  failure: { status: StatusCodes.CONFLICT, message: "Email already exists" },
});

export async function registerHrUser(input: {
  email: string;
  password: string;
  cpassword: string;
  moreDetails?: unknown;
  firstName?: string;
  lastName?: string;
  companyLinkedIn?: string;
  phoneNumber?: string;
}): Promise<
  | { user: NonNullable<Awaited<ReturnType<typeof UserService.saveUser>>> }
  | RegisterFailure
> {
  if (await UserService.emailExists(input.email)) {
    return emailExistsFailure();
  }
  if (input.password !== input.cpassword) {
    return {
      failure: {
        status: StatusCodes.BAD_REQUEST,
        message: "Passwords do not match",
      },
    };
  }
  const user = await UserService.saveUser({
    email: input.email,
    password: input.password,
    moreDetails: input.moreDetails,
    firstName: input.firstName,
    lastName: input.lastName,
    companyLinkedIn: input.companyLinkedIn,
    phoneNumber: input.phoneNumber,
  } as UserTypes);
  if (!user) {
    return emailExistsFailure();
  }
  await OtpService.createAndSendOtp(input.email, "Verify Email OTP", {
    firstName: input.firstName,
    isSignup: true,
  });
  return { user };
}
