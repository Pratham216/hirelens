export interface VerifiedAccessTokenUser {
  _id: string;
  email: string;
  name?: string;
  isHireLensUser: boolean;
  userDocument: unknown;
}
