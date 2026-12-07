import { Router } from "express";
import { validate } from "../../common/middleware/validate";
import { verifyAdmin } from "../../common/middleware/verifyAuth";
import { contactController } from "./contact.controller";
import { idParam, inboxQuery, readBody } from "./contact.schema";

// Admin only, never cached. Mounted at /api/admin:  GET /contacts   PATCH /contacts/:id   DELETE /contacts/:id
const router = Router();
router.use(verifyAdmin);

router.get("/contacts", validate({ query: inboxQuery }), contactController.list);
router.patch("/contacts/:id", validate({ params: idParam, body: readBody }), contactController.setRead);
router.delete("/contacts/:id", validate({ params: idParam }), contactController.remove);

export default router;
