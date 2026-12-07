import mongoose, { Document, Schema } from "mongoose";
import sanitizeSlug from "../../common/utils/slug";

export interface IProductImage {
  url: string;
  cloudinaryId: string;
}

export interface IProduct extends Document {
  productName: string;
  brand?: string;      // display name, kept in step with the Brand collection
  brandSlug?: string;
  category: string;    // display name, kept in step with the Category collection
  categorySlug: string;
  slug: string;
  description: string;
  images: IProductImage[];
  coverImageIndex?: number;
  launchedAt?: Date;   // set while the product counts as a "new launch"
  createdAt?: Date;
  updatedAt?: Date;
}

const productSchema = new Schema<IProduct>(
  {
    productName: { type: String, required: true, trim: true },
    brand: { type: String, trim: true },
    brandSlug: { type: String, index: true }, // required by the API; optional here so older products still load
    category: { type: String, required: true, index: true, trim: true },
    slug: { type: String, required: true, unique: true },
    categorySlug: { type: String, required: true, index: true },
    description: { type: String, required: true, default: "", trim: true },
    images: {
      type: [{ url: { type: String, required: true }, cloudinaryId: { type: String, required: true } }],
      default: [],
    },
    coverImageIndex: { type: Number, default: 0 },
    launchedAt: { type: Date, index: true },
  },
  { timestamps: true }
);

// the product list filters by brand and/or category, newest first
productSchema.index({ brandSlug: 1, categorySlug: 1, createdAt: -1 });

productSchema.pre("save", function (next) {
  if (!this.slug) this.slug = sanitizeSlug(this.productName);
  if (!this.categorySlug) this.categorySlug = sanitizeSlug(this.category);

  if (this.images.length === 0) this.coverImageIndex = undefined;
  else if (typeof this.coverImageIndex !== "number" || this.coverImageIndex >= this.images.length) this.coverImageIndex = 0;

  next();
});

const Product = mongoose.model<IProduct>("Product", productSchema);
export default Product;
