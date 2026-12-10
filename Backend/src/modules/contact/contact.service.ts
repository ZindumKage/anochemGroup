import { notFound } from "../../common/errors/AppError";
import { sendContactNotification } from "./contact.email";
import Contact from "./contact.model";
import type { InboxQuery, SubmitInput } from "./contact.schema";

export const contactService = {
  // Public form. The message is saved first; the email goes out in the background,
  // so a mail problem never turns a saved message into an error for the visitor.
  async submit(data: SubmitInput) {
    const doc = await Contact.create({
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      phoneNumber: data.phoneNumber || "N/A",
      productInterest: data.productInterest,
      product: data.product || data.productName || "N/A",
      productSlug: data.productSlug || undefined,
      message: data.message,
    });
    sendContactNotification({
      firstName: doc.firstName,
      lastName: doc.lastName,
      email: doc.email,
      phoneNumber: doc.phoneNumber ?? undefined,
      productInterest: doc.productInterest,
      product: doc.product,
      message: doc.message,
    }).catch((err) => console.error("Contact email failed:", err));
  },

  // Admin inbox, newest first. unread=true shows only unread messages.
  async list(q: InboxQuery) {
    const filter = q.unread ? { read: { $ne: true } } : {};
    const [rows, totalItems, unreadCount] = await Promise.all([
      Contact.find(filter)
        .sort({ createdAt: -1 })
        .skip((q.page - 1) * q.limit)
        .limit(q.limit)
        .lean(),
      Contact.countDocuments(filter),
      Contact.countDocuments({ read: { $ne: true } }),
    ]);
    return {
      page: q.page,
      totalPages: Math.max(1, Math.ceil(totalItems / q.limit)),
      totalItems,
      unreadCount,
      items: rows.map((r) => ({ ...r, read: Boolean(r.read) })),
    };
  },

  async setRead(id: string, read: boolean) {
    const update = read
      ? { $set: { read: true, readAt: new Date() } }
      : { $set: { read: false }, $unset: { readAt: "" } };
    const doc = await Contact.findByIdAndUpdate(id, update, {
      new: true,
    }).lean();
    if (!doc) throw notFound("Message not found");
    return { ...doc, read: Boolean(doc.read) };
  },

  async remove(id: string) {
    const doc = await Contact.findByIdAndDelete(id);
    if (!doc) throw notFound("Message not found");
  },
};
