import { Router } from "express";
import { validate } from "../../common/middleware/validate";
import { contactController } from "./contact.controller";
import { submitSchema } from "./contact.schema";

// Public. Mounted at /api/contact:  POST /api/contact   (rate limited in app.ts)
const router = Router();
router.post("/", validate({ body: submitSchema }), contactController.submit);

export default router;
