import fs from "node:fs";
import type { NextFunction, Request, Response } from "express";

// Put this BEFORE the multer middleware. Once the response is finished (success, validation error or
// aborted request) it deletes the temp files multer saved in uploads/, so the folder never fills up.
export const cleanupUploads = (req: Request, res: Response, next: NextFunction) => {
  res.on("close", () => {
    const many = Array.isArray(req.files) ? req.files : Object.values(req.files ?? {}).flat();
    const files = [req.file, ...many].filter(Boolean) as Express.Multer.File[];
    files.forEach((f) => fs.promises.unlink(f.path).catch(() => {}));
  });
  next();
};
