import { Router } from "express";
import cloudinary from "../../config/cloudinary";
import { badRequest } from "../../common/errors/AppError";
import { cleanupUploads } from "../../common/middleware/cleanupUploads";
import { upload } from "../../common/middleware/upload";
import { verifyAdmin } from "../../common/middleware/verifyAuth";

// Generic image upload for the admin (hero image and anything similar). Mounted at /api/admin:  POST /upload
// Send multipart with one file in the field "image". Returns { url }.
const router = Router();
router.use(verifyAdmin);

router.post("/upload", cleanupUploads, upload.single("image"), async (req, res) => {
  if (!req.file) throw badRequest("No image was sent");
  const result = await cloudinary.uploader.upload(req.file.path, { folder: "anochem/site" });
  res.status(201).json({ url: result.secure_url });
});

export default router;
