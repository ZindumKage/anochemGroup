import type { Request, Response } from "express";
import { productService } from "./products.service";
import type { ListQuery } from "./products.schema";

// Thin: read the validated input, call the service, send the result. Errors go to the error handler.
const query = (res: Response) => res.locals.query as ListQuery;
const files = (req: Request) => (Array.isArray(req.files) ? req.files : []) as Express.Multer.File[];

export const productController = {
  list: async (_req: Request, res: Response) => res.json(await productService.list(query(res))),
  newLaunches: async (_req: Request, res: Response) => res.json(await productService.newLaunches()),
  search: async (req: Request, res: Response) => res.json(await productService.search(req.params.term as string, query(res))),
  byCategory: async (req: Request, res: Response) =>
    res.json(await productService.list({ ...query(res), category: req.params.slug as string })),
  bySlug: async (req: Request, res: Response) => res.json(await productService.bySlug(req.params.slug as string)),
  related: async (req: Request, res: Response) => res.json(await productService.related(req.params.slug as string)),

  create: async (req: Request, res: Response) => res.status(201).json({ product: await productService.create(req.body, files(req)) }),
  update: async (req: Request, res: Response) =>
    res.json({ product: await productService.update(req.params.slug as string, req.body, files(req)) }),
  remove: async (req: Request, res: Response) => {
    await productService.remove(req.params.slug as string);
    res.json({ success: true });
  },
};
