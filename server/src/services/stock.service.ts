import { Types } from 'mongoose';
import { Product } from '../models/Product';
import { ApiError } from '../utils/ApiError';

export type StockLine = { productId: Types.ObjectId; title: string; quantity: number };

export const releaseStock = (lines: StockLine[]) =>
  Promise.all(lines.map((l) => Product.updateOne({ _id: l.productId }, { $inc: { stock: l.quantity } })));

export async function reserveStock(lines: StockLine[]) {
  const reserved: StockLine[] = [];
  try {
    for (const line of lines) {
      const result = await Product.updateOne(
        { _id: line.productId, stock: { $gte: line.quantity } },
        { $inc: { stock: -line.quantity } }
      );
      if (result.modifiedCount === 0) {
        throw new ApiError(409, `${line.title} is out of stock or has fewer units than requested`);
      }
      reserved.push(line);
    }
  } catch (err) {
    await releaseStock(reserved);
    throw err;
  }
  return reserved;
}
