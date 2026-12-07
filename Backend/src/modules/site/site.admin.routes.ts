import { Router } from "express";
import { verifyAdmin } from "../../common/middleware/verifyAuth";
import { validate } from "../../common/middleware/validate";
import { aboutSchema, settingsSchema } from "./site.schema";
import { siteService } from "./site.service";

// Admin only. Mounted at /api/admin:  GET/PUT /settings   GET/PUT /about
const router = Router();
router.use(verifyAdmin);

router.get("/settings", async (_req, res) => {
  res.json(await siteService.getSettings());
});

router.put("/settings", validate({ body: settingsSchema }), async (req, res) => {
  res.json(await siteService.saveSettings(req.body));
});

router.get("/about", async (_req, res) => {
  res.json(await siteService.getAboutFresh());
});

router.put("/about", validate({ body: aboutSchema }), async (req, res) => {
  res.json(await siteService.saveAbout(req.body));
});

export default router;
