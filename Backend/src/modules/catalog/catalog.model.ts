import { Schema, model } from "mongoose";

const common = {
  name: { type: String, required: true, trim: true },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  }, // fixed after creation
  order: { type: Number, default: 0 },
  active: { type: Boolean, default: true },
};

// The Cloudinary ids stay in the database but are never sent to the website.
const toJSON = {
  transform: (_doc: unknown, ret: Record<string, unknown>) => {
    delete ret.__v;
    delete ret.logoId;
    delete ret.imageId;
    return ret;
  },
};

export const Brand = model(
  "Brand",
  new Schema(
    {
      ...common,
      tagline: { type: String, default: "" },
      logo: String,
      logoId: String,
    },
    { timestamps: true, toJSON },
  ),
);

export const Category = model(
  "Category",
  new Schema(
    { ...common, image: String, imageId: String },
    { timestamps: true, toJSON },
  ),
);
