import { Request, Response } from "express";
import Product from "./product.model";
import cloudinary from "../../config/cloudinary";
import { getPagination } from "../../common/utils/pagination";
import { clearProductCaches } from "../../common/middleware/cache";
import sanitizeSlug from "../../common/utils/slug";

// ---------------- PUBLIC ----------------

// Get single product by slug
export const getProductBySlug = async (
  req: Request<{ slug: string }>,
  res: Response,
) => {
  const { slug } = req.params;

  try {
    const product = await Product.findOne({ slug });
    if (!product) return res.status(404).json({ error: "Product not found" });

    res.json(product);
  } catch (err) {
    console.error("Error fetching product by slug:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// Get related products
export const getRelatedProducts = async (
  req: Request<{ slug: string }>,
  res: Response,
) => {
  const { slug } = req.params;

  try {
    const currentProduct = await Product.findOne({ slug });
    if (!currentProduct)
      return res.status(404).json({ error: "Product not found" });

    const related = await Product.find({
      categorySlug: currentProduct.categorySlug,
      slug: { $ne: slug },
    })
      .limit(5)
      .sort({ createdAt: -1 });

    res.json(related);
  } catch (err) {
    console.error("Error fetching related products:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// Paginated list
export const getAllProducts = async (req: Request, res: Response) => {
  const { page, limit, skip, sortField, order } = getPagination(req);

  const products = await Product.find()
    .sort({ [sortField]: order })
    .skip(skip)
    .limit(limit);

  const total = await Product.countDocuments();

  res.json({
    page,
    totalPages: Math.ceil(total / limit),
    totalItems: total,
    items: products,
  });
};

// Get products by category
export const getProductsByCategory = async (
  req: Request<{ slug: string }>,
  res: Response,
) => {
  try {
    const { slug } = req.params;
    const { page, limit, skip, sortField, order } = getPagination(req);

    const products = await Product.find({ categorySlug: slug })
      .sort({ [sortField]: order })
      .skip(skip)
      .limit(limit);

    const total = await Product.countDocuments({ categorySlug: slug });

    res.json({
      page,
      totalPages: Math.ceil(total / limit),
      totalItems: total,
      items: products,
    });
  } catch (err) {
    console.error("Error fetching category:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// Search products
export const searchProducts = async (
  req: Request<{ term: string }>,
  res: Response
) => {
  let { term } = req.params;

  // Make sure term is a string
  if (Array.isArray(term)) term = term[0];

  // Escape regex special characters (security best practice)
  const safeTerm = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(safeTerm, "i");

  const { page, limit, skip, sortField, order } = getPagination(req);

  const products = await Product.find({ productName: regex })
    .sort({ [sortField]: order })
    .skip(skip)
    .limit(limit);

  const total = await Product.countDocuments({ productName: regex });

  res.json({
    page,
    totalPages: Math.ceil(total / limit),
    totalItems: total,
    items: products,
  });
};

// ---------------- ADMIN ----------------

// Create product
export const createProduct = async (req: Request, res: Response) => {
  try {
    const { productName, category, description, coverImageIndex } = req.body;

    if (!productName || !category || !description) {
      return res.status(400).json({ error: "Missing required fields." });
    }

    const slugBase = sanitizeSlug(productName);
    let slug = slugBase;
    let attempt = 1;

    while (await Product.exists({ slug })) {
      slug = `${slugBase}-${attempt++}`;
    }

    const images: any[] = [];

    if (req.files && Array.isArray(req.files)) {
      for (const file of req.files as Express.Multer.File[]) {
        const uploaded = await cloudinary.uploader.upload(file.path);
        images.push({
          url: uploaded.secure_url,
          cloudinaryId: uploaded.public_id,
        });
      }
    }

    const product = await Product.create({
      productName,
      category,
      description,
      slug,
      categorySlug: sanitizeSlug(category),
      images,
      coverImageIndex: images.length
        ? Math.min(Number(coverImageIndex) || 0, images.length - 1)
        : undefined,
    });

    await clearProductCaches(product.categorySlug);

    return res.status(201).json({ product });
  } catch (err) {
    console.error("CREATE PRODUCT ERROR:", err);
    return res.status(500).json({ error: "Server error." });
  }
};

// Update product
export const updateProduct = async (
  req: Request<{ slug: string }>,
  res: Response,
) => {
  try {
    const { slug } = req.params;
    const { productName, category, description } = req.body;

    const product = await Product.findOne({ slug });
    if (!product) return res.status(404).json({ error: "Product not found." });

    if (productName) product.productName = productName;
    if (category) {
      product.category = category;
      product.categorySlug = sanitizeSlug(category);
    }
    if (description) product.description = description;

    await product.save();

    await clearProductCaches(product.categorySlug);
    await clearProductCaches(product.slug);

    return res.json({ product });
  } catch (err) {
    console.error("UPDATE PRODUCT ERROR:", err);
    return res.status(500).json({ error: "Server error." });
  }
};

// Delete product
export const deleteProduct = async (
  req: Request<{ slug: string }>,
  res: Response,
) => {
  try {
    const { slug } = req.params;
    const product = await Product.findOne({ slug });

    if (!product) return res.status(404).json({ error: "Not found" });

    for (const img of product.images) {
      try {
        await cloudinary.uploader.destroy(img.cloudinaryId);
      } catch (err) {
        console.error("Cloudinary delete error:", err);
      }
    }

    await product.deleteOne();
    await clearProductCaches(product.categorySlug);

    return res.json({ success: true });
  } catch (err) {
    console.error("DELETE PRODUCT ERROR:", err);
    return res.status(500).json({ error: "Server error." });
  }
};
