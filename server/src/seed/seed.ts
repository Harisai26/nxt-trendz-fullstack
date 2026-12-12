import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import { connectDB } from '../config/db';
import { Product } from '../models/Product';

type SeedProduct = {
  sku: string; title: string; slug: string; description: string; category: string; brand: string;
  price: number; originalPrice: number; currency: string; rating: number; reviewCount: number;
  stock: number; images: string[]; isFeatured: boolean; tags: string[]; isDemo: boolean;
};

const palette: Record<string, { bg: string; fg: string }> = {
  Clothing: { bg: '#E0E7FF', fg: '#4338CA' },
  Electronics: { bg: '#E2E8F0', fg: '#334155' },
  Footwear: { bg: '#EDE9FE', fg: '#6D28D9' },
  Accessories: { bg: '#DBEAFE', fg: '#1D4ED8' },
  'Home and Living': { bg: '#F1F5F9', fg: '#475569' },
};

const shapes = [
  (c: string) => `<circle cx="400" cy="330" r="190" fill="${c}" opacity="0.15"/>`,
  (c: string) => `<rect x="190" y="150" width="420" height="360" rx="48" fill="${c}" opacity="0.15"/>`,
  (c: string) => `<path d="M120 540 L400 120 L680 540 Z" fill="${c}" opacity="0.15"/>`,
];

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

const placeholder = (title: string, category: string, view: number) => {
  const { bg, fg } = palette[category] ?? { bg: '#F1F5F9', fg: '#334155' };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" role="img" aria-label="${esc(title)}">
<rect width="800" height="800" fill="${bg}"/>${shapes[view](fg)}
<text x="400" y="610" text-anchor="middle" font-family="Arial, sans-serif" font-size="44" font-weight="700" fill="${fg}">${esc(title)}</text>
<text x="400" y="665" text-anchor="middle" font-family="Arial, sans-serif" font-size="26" fill="${fg}" opacity="0.7">${esc(category)} - demo image</text>
</svg>`;
};

async function seed() {
  const data = JSON.parse(fs.readFileSync(path.join(__dirname, '../../data/products.json'), 'utf-8')) as SeedProduct[];
  const imageDir = path.join(__dirname, '../../public/images');
  fs.mkdirSync(imageDir, { recursive: true });

  const products = data.map((p) => ({
    ...p,
    images:p.images?.length > 0 ? p.images: [0, 1, 2].map((view) => {
      const file = `${p.slug}-${view + 1}.svg`;
      fs.writeFileSync(path.join(imageDir, file), placeholder(p.title, p.category, view));
      return `/images/${file}`;
    }),
  }));

  await connectDB();
  await Product.bulkWrite(
    products.map((p) => ({ updateOne: { filter: { sku: p.sku }, update: { $set: p }, upsert: true } }))
  );
  console.log(`Seeded ${products.length} products`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
