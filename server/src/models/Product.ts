import { Schema, model } from 'mongoose';

const productSchema = new Schema(
  {
    sku: { type: String, required: true, unique: true },
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String, required: true },
    category: { type: String, required: true, index: true },
    brand: { type: String, required: true, index: true },
    price: { type: Number, required: true, min: 0 },
    originalPrice: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'INR' },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
    stock: { type: Number, required: true, min: 0 },
    images: [String],
    isFeatured: { type: Boolean, default: false },
    tags: [String],
    isDemo: { type: Boolean, default: true },
  },
  { timestamps: true }
);

productSchema.index({ price: 1 });
productSchema.index({ rating: -1 });

export const Product = model('Product', productSchema);
