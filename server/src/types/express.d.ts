/**
 * Express type declarations using declaration merging
 * This extends Express's Locals interface globally, following Express best practices
 *
 * After the authentication middleware runs, res.locals.user will be available
 * and TypeScript will automatically know about it.
 */

/**
 * User information attached to res.locals after authentication
 * This is the minimal user data available on all authenticated requests
 */
export interface AuthenticatedUser {
  _id: string | { toString(): string };
  email?: string;
  name?: string;
  [key: string]: unknown;
}
