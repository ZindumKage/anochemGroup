import { Router } from "express";
import { siteService } from "./site.service";

// Public. Mounted at /api:  GET /api/site   GET /api/about
const router = Router();

router.get("/site", async (_req, res) => {
  res.json(await siteService.getSiteCore());
});

router.get("/about", async (_req, res) => {
  res.json(await siteService.getAbout());
});

export default router;
