import type { RequestHandler, Router } from "express";
import type { ZodSchema } from "zod";
import isAuthenticated from "../middleware/auth.middleware";
import {
  validate,
  validateParams,
  validateQuery,
} from "../middleware/validate.middleware";

export type RouteMethod = "get" | "post" | "put" | "patch" | "delete";

export interface RouteSchemas {
  body?: ZodSchema<unknown>;
  query?: ZodSchema<unknown>;
  params?: ZodSchema<unknown>;
}

function schemaMiddlewares(schemas: RouteSchemas): RequestHandler[] {
  const middlewares: RequestHandler[] = [];
  if (schemas.params) {
    middlewares.push(validateParams(schemas.params));
  }
  if (schemas.query) {
    middlewares.push(validateQuery(schemas.query));
  }
  if (schemas.body) {
    middlewares.push(validate(schemas.body));
  }
  return middlewares;
}

function registerRoute(
  router: Router,
  guards: RequestHandler[],
  method: RouteMethod,
  path: string,
  schemas: RouteSchemas,
  handler: RequestHandler,
  afterValidation: RequestHandler[] = []
): void {
  router[method](
    path,
    ...guards,
    ...schemaMiddlewares(schemas),
    ...afterValidation,
    handler
  );
}

export function authedRoute(
  router: Router,
  method: RouteMethod,
  path: string,
  schemas: RouteSchemas,
  handler: RequestHandler,
  extra: RequestHandler[] = [],
  afterValidation: RequestHandler[] = []
): void {
  registerRoute(
    router,
    [isAuthenticated, ...extra],
    method,
    path,
    schemas,
    handler,
    afterValidation
  );
}

export function publicRoute(
  router: Router,
  method: RouteMethod,
  path: string,
  schemas: RouteSchemas,
  handler: RequestHandler,
  extra: RequestHandler[] = [],
  afterValidation: RequestHandler[] = []
): void {
  registerRoute(router, extra, method, path, schemas, handler, afterValidation);
}
