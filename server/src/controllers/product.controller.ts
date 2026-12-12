import { Request, Response } from 'express';
import { z } from 'zod';
import { Product } from '../models/Product';
import { ApiError } from '../utils/ApiError';

const listQuery = z.object({
  search: z.string().trim().optional(),
  category: z.string().optional(),
  brand: z.string().optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  minRating: z.coerce.number().min(0).max(5).optional(),
  featured: z.enum(['true']).optional(),
  sort: z.enum(['popular', 'price_asc', 'price_desc', 'rating', 'newest']).default('popular'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(48).default(12),
});

const sorts = {
  popular: { reviewCount: -1 },
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  rating: { rating: -1 },
  newest: { createdAt: -1 },
} as const;

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const listProducts = async (req: Request, res: Response) => {
  const q = listQuery.parse(req.query);
  const filter: Record<string, unknown> = {};

  if (q.search) {
    const rx = new RegExp(escapeRegex(q.search), 'i');
    filter.$or = [{ title: rx }, { brand: rx }, { category: rx }, { tags: rx }];
  }
  if (q.category) filter.category = { $in: q.category.split(',') };
  if (q.brand) filter.brand = { $in: q.brand.split(',') };
  if (q.minPrice !== undefined || q.maxPrice !== undefined) {
    filter.price = {
      ...(q.minPrice !== undefined && { $gte: q.minPrice }),
      ...(q.maxPrice !== undefined && { $lte: q.maxPrice }),
    };
  }
  if (q.minRating !== undefined) filter.rating = { $gte: q.minRating };
  if (q.featured) filter.isFeatured = true;

  const [items, total] = await Promise.all([
    Product.find(filter)
      .sort({ ...sorts[q.sort], _id: 1 })
      .skip((q.page - 1) * q.limit)
      .limit(q.limit),
    Product.countDocuments(filter),
  ]);

  res.json({ items, page: q.page, limit: q.limit, total, totalPages: Math.ceil(total / q.limit) });
};

export const getFilters = async (_req: Request, res: Response) => {
  const [categories, brands, range] = await Promise.all([
    Product.distinct('category'),
    Product.distinct('brand'),
    Product.aggregate([{ $group: { _id: null, min: { $min: '$price' }, max: { $max: '$price' } } }]),
  ]);
  res.json({
    categories: categories.sort(),
    brands: brands.sort(),
    price: { min: range[0]?.min ?? 0, max: range[0]?.max ?? 0 },
  });
};

export const getProduct = async (req: Request, res: Response) => {
  const product = await Product.findOne({ slug: req.params.slug });
  if (!product) throw new ApiError(404, 'Product not found');
  const related = await Product.find({ category: product.category, _id: { $ne: product._id } })
    .sort({ rating: -1 })
    .limit(4);
  res.json({ product, related });
};
