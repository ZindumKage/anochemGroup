import type { NextFunction, Request, Response } from "express";
import multer from "multer";
import { ZodError } from "zod";
import { AppError } from "./AppError";

export const notFoundHandler = (req: Request, res: Response) => {
  res.status(404).json({ error: `Not found: ${req.method} ${req.path}`, code: "NOT_FOUND" });
};

// Every error response has the shape { error, code?, details? }; the website reads `error`.
export const errorHandler = (err: any, _req: Request, res: Response, next: NextFunction) => {
  if (res.headersSent) return next(err);

  if (err instanceof AppError) return res.status(err.status).json({ error: err.message, code: err.code, details: err.details });

  if (err instanceof ZodError) {
    const details = err.issues.map((i) => ({ path: i.path.join("."), message: i.message }));
    return res.status(400).json({ error: "Validation failed", code: "VALIDATION", details });
  }
  if (err instanceof multer.MulterError) {
    const error = err.code === "LIMIT_FILE_SIZE" ? "File too large (max 5MB)" : err.message;
    return res.status(400).json({ error, code: "UPLOAD" });
  }
  if (err?.code === 11000) return res.status(409).json({ error: "Already exists", code: "DUPLICATE" });
  if (err?.name === "ValidationError") return res.status(400).json({ error: err.message, code: "VALIDATION" });
  if (typeof err?.message === "string" && err.message.startsWith("CORS")) {
    return res.status(403).json({ error: "Origin not allowed", code: "CORS" });
  }
  // Other 4xx errors, such as malformed JSON from body-parser
  if (typeof err?.status === "number" && err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ error: err.message });
  }

  console.error("Unhandled error:", err);
  return res.status(500).json({ error: "Something went wrong" });
};
