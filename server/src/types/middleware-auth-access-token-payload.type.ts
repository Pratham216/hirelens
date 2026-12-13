import type { JwtPayload } from "jsonwebtoken";

export interface AccessTokenPayload extends JwtPayload {
  _id: string;
  email_id?: string;
  session_id?: string;
}
