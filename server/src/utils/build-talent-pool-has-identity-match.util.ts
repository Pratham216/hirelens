import { TALENT_POOL_PHONE_FIELD_PATHS } from "../constants/talent-pool-identity.constants";

const NON_EMPTY = {
  $exists: true,
  $nin: ["", " ", null],
} as const;

export function buildTalentPoolHasIdentityMatch(): Record<string, unknown> {
  return {
    $or: [
      { email: NON_EMPTY },
      ...TALENT_POOL_PHONE_FIELD_PATHS.map((field) => ({
        [field]: NON_EMPTY,
      })),
    ],
  };
}
