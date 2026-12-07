import { Router } from "express";
import { verifyAdmin } from "../../common/middleware/verifyAuth";
import { Brand, Category } from "./catalog.model";
import { makeCatalogRouter } from "./catalog.controller";
import { makeCatalogService } from "./catalog.service";

// Exported so the public /site endpoint can call brandService.listActive() and categoryService.listActive().
export const brandService = makeCatalogService({
  name: "brand", model: Brand, imageField: "logo", productField: "brandSlug", folder: "anochem/brands",
});
export const categoryService = makeCatalogService({
  name: "category", model: Category, imageField: "image", productField: "categorySlug", folder: "anochem/categories",
});

// Mounted at /api/admin:  /brands and /categories
const router = Router();
router.use(verifyAdmin);
router.use("/brands", makeCatalogRouter(brandService, "logo"));
router.use("/categories", makeCatalogRouter(categoryService, "image"));

export default router;
