import type { NextFunction, Request, Response } from "express";
import type { ZodTypeAny } from "zod";

type Schemas = { body?: ZodTypeAny; params?: ZodTypeAny; query?: ZodTypeAny };

// Usage: router.post("/x", upload.array("images", 8), validate({ body: createSchema }), controller)
// Replaces req.body and req.params with the parsed values. Express 5's req.query is read-only,
// so the parsed query is placed in res.locals.query instead.
// A failure throws a ZodError, which the error handler answers with a 400.
export const validate = (schemas: Schemas) => (req: Request, res: Response, next: NextFunction) => {
  if (schemas.body) req.body = schemas.body.parse(req.body);
  if (schemas.params) req.params = schemas.params.parse(req.params) as typeof req.params;
  if (schemas.query) res.locals.query = schemas.query.parse(req.query);
  next();
};
