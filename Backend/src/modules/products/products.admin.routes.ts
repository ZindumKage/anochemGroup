import { Router } from "express";
import { cleanupUploads } from "../../common/middleware/cleanupUploads";
import { upload } from "../../common/middleware/upload";
import { validate } from "../../common/middleware/validate";
import { verifyAdmin } from "../../common/middleware/verifyAuth";
import { productController as c } from "./products.controller";
import { createSchema, slugParam, updateSchema } from "./products.schema";

// Admin only. Mounted at /api/admin.
const router = Router();
router.use(verifyAdmin);

router.get("/verify", (_req, res) => res.json({ message: "Admin verified" }));

router.post("/products", cleanupUploads, upload.array("images", 8), validate({ body: createSchema }), c.create);
router.put(
  "/products/:slug",
  cleanupUploads,
  upload.array("images", 8),
  validate({ params: slugParam, body: updateSchema }),
  c.update
);
router.delete("/products/:slug", validate({ params: slugParam }), c.remove);

export default router;
