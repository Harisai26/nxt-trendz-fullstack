import { Request, Response } from 'express';
import { z } from 'zod';
import * as cart from '../services/cart.service';

const addSchema = z.object({
  productId: z.string().min(1),
  quantity: z.coerce.number().int().min(1).max(10).default(1),
});
const updateSchema = z.object({ quantity: z.coerce.number().int().min(1).max(10) });

const send = async (req: Request, res: Response) => res.json(await cart.getCartSummary(req.userId as string));

export const getCart = send;

export const addToCart = async (req: Request, res: Response) => {
  const { productId, quantity } = addSchema.parse(req.body);
  await cart.addItem(req.userId as string, productId, quantity);
  await send(req, res);
};

export const updateQuantity = async (req: Request, res: Response) => {
  const { quantity } = updateSchema.parse(req.body);
  await cart.setItemQuantity(req.userId as string, req.params.productId as string, quantity);
  await send(req, res);
};

export const removeFromCart = async (req: Request, res: Response) => {
  await cart.removeItem(req.userId as string, req.params.productId as string);
  await send(req, res);
};

export const emptyCart = async (req: Request, res: Response) => {
  await cart.clearCart(req.userId as string);
  await send(req, res);
};
