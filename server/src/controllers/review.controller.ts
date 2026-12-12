import { Request, Response } from 'express';
import { z } from 'zod';
import { Product } from '../models/Product';
import { Review } from '../models/Review';
import { ApiError } from '../utils/ApiError';

const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(3, 'Write a few words').max(500),
});

const round1 = (n: number) => Math.round(n * 10) / 10;

const findProduct = async (slug: string) => {
  const product = await Product.findOne({ slug });
  if (!product) throw new ApiError(404, 'Product not found');
  return product;
};

export const listReviews = async (req: Request, res: Response) => {
  const product = await findProduct(req.params.slug as string);
  const reviews = await Review.find({ product: product._id })
    .populate('user', 'name')
    .sort({ createdAt: -1 })
    .limit(50);
  res.json({ reviews });
};

export const saveReview = async (req: Request, res: Response) => {
  const product = await findProduct(req.params.slug as string);
  const { rating, comment } = reviewSchema.parse(req.body);
  const existing = await Review.findOne({ user: req.userId, product: product._id });
  const total = product.rating * product.reviewCount;

  if (existing) {
    product.rating = round1((total - existing.rating + rating) / product.reviewCount);
    existing.set({ rating, comment });
    await existing.save();
  } else {
    product.rating = round1((total + rating) / (product.reviewCount + 1));
    product.reviewCount += 1;
    await Review.create({ user: req.userId, product: product._id, rating, comment });
  }
  await product.save();

  res.status(existing ? 200 : 201).json({ rating: product.rating, reviewCount: product.reviewCount });
};
