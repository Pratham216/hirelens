import { randomInt } from "node:crypto";

const createOtp = (otp_length: number): number =>
  randomInt(10 ** (otp_length - 1), 10 ** otp_length);

export { createOtp };
