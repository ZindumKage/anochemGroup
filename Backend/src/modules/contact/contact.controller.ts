import type { Request, Response } from "express";
import { contactService } from "./contact.service";
import type { InboxQuery } from "./contact.schema";

export const contactController = {
  submit: async (req: Request, res: Response) => {
    await contactService.submit(req.body);
    res.status(201).json({ message: "Contact form submitted successfully." });
  },
  list: async (_req: Request, res: Response) => res.json(await contactService.list(res.locals.query as InboxQuery)),
  setRead: async (req: Request, res: Response) => res.json(await contactService.setRead(req.params.id as string, req.body.read)),
  remove: async (req: Request, res: Response) => {
    await contactService.remove(req.params.id as string);
    res.json({ message: "Deleted" });
  },
};
