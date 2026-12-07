import { Router } from "express";
import { TTL } from "../../common/cache/cache";
import { cacheResponse } from "../../common/middleware/cacheResponse";
import { validate } from "../../common/middleware/validate";
import { productController as c } from "./products.controller";
import { listQuery, slugParam, termParam } from "./products.schema";

// Public. Mounted at /api/products.
// Order matters: /new-launches must come before /:slug.
const router = Router();

router.get("/", validate({ query: listQuery }), cacheResponse("products"), c.list);
router.get("/new-launches", cacheResponse("new-launches", TTL.SHORT), c.newLaunches);
router.get("/search/:term", validate({ params: termParam, query: listQuery }), cacheResponse("search"), c.search);
router.get("/category/:slug", validate({ params: slugParam, query: listQuery }), cacheResponse("category"), c.byCategory);
router.get("/:slug/related", validate({ params: slugParam }), cacheResponse("related", TTL.SHORT), c.related);
router.get("/:slug", validate({ params: slugParam }), cacheResponse("product"), c.bySlug);

export default router;
