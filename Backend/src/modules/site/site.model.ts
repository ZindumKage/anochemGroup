import { Schema, model } from "mongoose";

// One document (key "site") holds the editable website content. The sections are validated by Zod
// before they are saved, so they are stored as plain objects. Anything staff never set stays missing,
// and the website falls back to its built-in value for it.
const schema = new Schema(
  {
    key: { type: String, required: true, unique: true },
    company: Schema.Types.Mixed,
    home: Schema.Types.Mixed,
    about: Schema.Types.Mixed,
  },
  { timestamps: true, minimize: false }
);

export const SiteSettings = model("SiteSettings", schema);
export const SITE_KEY = "site";
