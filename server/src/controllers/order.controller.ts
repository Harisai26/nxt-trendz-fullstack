import { Request, Response } from 'express';
import { z } from 'zod';
import { Order } from '../models/Order';
import { User } from '../models/User';
import { clearCart, getCartSummary } from '../services/cart.service';
import { releaseStock, reserveStock } from '../services/stock.service';
import { ApiError } from '../utils/ApiError';

const createSchema = z.object({
  addressId: z.string().min(1, 'Select a delivery address'),
  paymentMethod: z.literal('COD'),
});

export const createOrder = async (req: Request, res: Response) => {
  const userId = req.userId as string;
  const { addressId, paymentMethod } = createSchema.parse(req.body);

  const user = await User.findById(userId);
  const address = user?.addresses.id(addressId);
  if (!address) throw new ApiError(400, 'Select a valid delivery address');

  const cart = await getCartSummary(userId);
  if (cart.items.length === 0) throw new ApiError(400, 'Your cart is empty');

  const reserved = await reserveStock(
    cart.items.map((i) => ({ productId: i.product._id, title: i.product.title, quantity: i.quantity }))
  );

  const order = await Order.create({
    user: userId,
    items: cart.items.map(({ product, quantity }) => ({
      product: product._id,
      title: product.title,
      image: product.images[0],
      price: product.price,
      quantity,
    })),
    shippingAddress: {
      fullName: address.fullName,
      phone: address.phone,
      line1: address.line1,
      line2: address.line2,
      city: address.city,
      state: address.state,
      pincode: address.pincode,
    },
    paymentMethod,
    subtotal: cart.subtotal,
    discount: cart.discount,
    deliveryCharge: cart.deliveryCharge,
    total: cart.total,
  }).catch(async (err) => {
    await releaseStock(reserved);
    throw err;
  });

  await clearCart(userId);
  res.status(201).json({ order });
};

export const listOrders = async (req: Request, res: Response) => {
  const orders = await Order.find({ user: req.userId }).sort({ createdAt: -1 });
  res.json({ orders });
};

export const getOrder = async (req: Request, res: Response) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.userId });
  if (!order) throw new ApiError(404, 'Order not found');
  res.json({ order });
};

export const cancelOrder = async (req: Request, res: Response) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.userId });
  if (!order) throw new ApiError(404, 'Order not found');
  if (order.status !== 'placed' && order.status !== 'confirmed') {
    throw new ApiError(400, 'This order can no longer be cancelled');
  }
  order.status = 'cancelled';
  await order.save();
  await releaseStock(order.items.map((i) => ({ productId: i.product, title: i.title, quantity: i.quantity })));
  res.json({ order });
};
