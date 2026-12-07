import { Router } from "express";
import { cleanupUploads } from "../../common/middleware/cleanupUploads";
import { upload } from "../../common/middleware/upload";
import { validate } from "../../common/middleware/validate";
import { createSchema, slugParam, updateSchema } from "./catalog.schema";
import type { CatalogService } from "./catalog.service";

// Builds the admin routes (list, create, update, delete) for one kind of item.
// imageField is also the name of the file field the admin form sends: "logo" or "image".
export function makeCatalogRouter(service: CatalogService, imageField: "logo" | "image") {
  const router = Router();
  const removeKey = imageField === "logo" ? "removeLogo" : "removeImage";

  router.get("/", async (_req, res) => {
    res.json(await service.list());
  });

  router.post("/", cleanupUploads, upload.single(imageField), validate({ body: createSchema }), async (req, res) => {
    res.status(201).json(await service.create(req.body, req.file));
  });

  router.put(
    "/:slug",
    cleanupUploads,
    upload.single(imageField),
    validate({ params: slugParam, body: updateSchema }),
    async (req, res) => {
      const { removeLogo, removeImage, ...data } = req.body;
      const remove = Boolean(removeKey === "removeLogo" ? removeLogo : removeImage);
      res.json(await service.update(req.params.slug as string, data, req.file, remove));
    }
  );

  router.delete("/:slug", validate({ params: slugParam }), async (req, res) => {
    await service.remove(req.params.slug as string);
    res.json({ message: "Deleted" });
  });

  return router;
}
