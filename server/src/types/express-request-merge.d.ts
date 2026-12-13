/**
 * Express Locals interface declaration merging
 * This file extends Express's Locals interface globally using declaration merging
 *
 * For request-scoped data that middleware makes available to later
 * middleware/controllers, Express provides res.locals specifically
 * for this purpose. Authenticated user info therefore lives on
 * res.locals.user (typed below), not on req.user.
 *
 * Note: This file is ignored by Biome because interface declaration merging
 * triggers the noInterfaceDeclaredMerging rule, which is a false positive
 * for this Express pattern.
 */

import type { AuthenticatedUser } from "./express";

declare global {
  namespace Express {
    interface Locals {
      /**
       * Authenticated user information
       * Available after the authentication middleware runs
       * @see middleware/auth.middleware.ts
       */
      user?: AuthenticatedUser;
      /**
       * Full user document loaded during authentication (untyped).
       * Prefer `user` (minimal AuthenticatedUser) unless the full
       * document is explicitly required.
       */
      userDocument?: unknown;
    }
  }
}

