import { Cart } from '../models/Cart';
import { Product } from '../models/Product';
import { ApiError } from '../utils/ApiError';
import { calcTotals } from '../utils/pricing';

const getOrCreateCart = async (userId: string) =>
  (await Cart.findOne({ user: userId })) ?? (await Cart.create({ user: userId, items: [] }));

export async function getCartSummary(userId: string) {
  const cart = await Cart.findOne({ user: userId });
  const lines = cart?.items ?? [];
  const products = await Product.find({ _id: { $in: lines.map((l) => l.product) } });
  const byId = new Map(products.map((p) => [p._id.toString(), p]));

  const items = lines.flatMap((l) => {
    const product = byId.get(l.product.toString());
    return product ? [{ product, quantity: l.quantity }] : [];
  });

  const totals = calcTotals(
    items.map(({ product, quantity }) => ({
      price: product.price,
      originalPrice: product.originalPrice,
      quantity,
    }))
  );

  return { items, itemCount: items.reduce((n, i) => n + i.quantity, 0), ...totals };
}

async function changeQuantity(userId: string, productId: string, next: (current: number) => number) {
  const product = await Product.findById(productId);
  if (!product) throw new ApiError(404, 'Product not found');
  if (product.stock === 0) throw new ApiError(400, `${product.title} is out of stock`);

  const cart = await getOrCreateCart(userId);
  const line = cart.items.find((i) => i.product.toString() === productId);
  const quantity = next(line?.quantity ?? 0);

  if (quantity < 1) throw new ApiError(400, 'Quantity must be at least 1');
  if (quantity > product.stock) throw new ApiError(400, `Only ${product.stock} of ${product.title} in stock`);

  if (line) line.quantity = quantity;
  else cart.items.push({ product: product._id, quantity });
  await cart.save();
}

export const addItem = (userId: string, productId: string, qty = 1) =>
  changeQuantity(userId, productId, (current) => current + qty);

export const setItemQuantity = (userId: string, productId: string, qty: number) =>
  changeQuantity(userId, productId, () => qty);

export const removeItem = (userId: string, productId: string) =>
  Cart.updateOne({ user: userId }, { $pull: { items: { product: productId } } });

export const clearCart = (userId: string) => Cart.updateOne({ user: userId }, { $set: { items: [] } });
