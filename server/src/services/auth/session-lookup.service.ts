import { findUserByEmailOrId, findUserPublicById } from "@queries/user.queries";
import { comparePassword } from "../../utils/password.util";

export type AuthBrand = "hirelens";

export function requireUserByEmail(email: string) {
  return findUserByEmailOrId(email).orFail();
}

export async function findUserPublicAcrossBrands(id: unknown): Promise<
  | { user: Awaited<ReturnType<typeof findUserPublicById>>; brand: "hirelens" }
  | { user: null; brand: null }
> {
  const user = await findUserPublicById(id);
  if (user) {
    return { user, brand: "hirelens" };
  }
  return { user: null, brand: null };
}

export async function requireVerifiedUserByEmail(emailOrId: string) {
  const user = await findUserByEmailOrId(emailOrId).orFail();
  return user;
}

export async function verifyUserPassword(
  user: unknown,
  password: string
): Promise<boolean> {
  const candidate = user as {
    password?: string;
  };
  return await comparePassword(password, candidate.password as string);
}
