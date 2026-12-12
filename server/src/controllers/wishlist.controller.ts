import { Request, Response } from 'express';
import { Product } from '../models/Product';
import { Wishlist } from '../models/Wishlist';
import { addItem } from '../services/cart.service';
import { ApiError } from '../utils/ApiError';

const send = async (req: Request, res: Response) => {
  const wishlist = await Wishlist.findOne({ user: req.userId }).populate('products');
  res.json({ products: wishlist?.products ?? [] });
};

export const getWishlist = send;

export const addToWishlist = async (req: Request, res: Response) => {
  if (!(await Product.exists({ _id: req.params.productId }))) throw new ApiError(404, 'Product not found');
  await Wishlist.updateOne(
    { user: req.userId },
    { $addToSet: { products: req.params.productId } },
    { upsert: true }
  );
  await send(req, res);
};

export const removeFromWishlist = async (req: Request, res: Response) => {
  await Wishlist.updateOne({ user: req.userId }, { $pull: { products: req.params.productId } });
  await send(req, res);
};

export const moveToCart = async (req: Request, res: Response) => {
  await addItem(req.userId as string, req.params.productId as string);
  await Wishlist.updateOne({ user: req.userId }, { $pull: { products: req.params.productId } });
  await send(req, res);
};
