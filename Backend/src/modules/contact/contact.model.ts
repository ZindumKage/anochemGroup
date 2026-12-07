import mongoose from "mongoose";

const contactSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phoneNumber: { type: String, trim: true },
    productInterest: { type: String, required: true, trim: true }, // the topic chosen in the form
    product: { type: String, default: "N/A" },
    productSlug: { type: String },
    message: { type: String, required: true },
    read: { type: Boolean, default: false, index: true }, // older messages have no value, which counts as unread
    readAt: { type: Date },
  },
  { timestamps: true }
);

contactSchema.index({ createdAt: -1 });

// Retention: an UNREAD message is never deleted. A message is removed 180 days after it was marked read
// (marking it unread again clears readAt, so it stays). Replaces the old rule that deleted everything after 14 days.
contactSchema.index({ readAt: 1 }, { expireAfterSeconds: 180 * 24 * 60 * 60 });

const Contact = mongoose.model("Contact", contactSchema);
export default Contact;
