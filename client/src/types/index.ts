export type Product = {
  _id: string;
  sku: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  brand: string;
  price: number;
  originalPrice: number;
  rating: number;
  reviewCount: number;
  stock: number;
  images: string[];
  isFeatured: boolean;
  tags: string[];
};

export type Address = {
  _id: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
};

export type AddressInput = Omit<Address, '_id'>;

export type User = {
  _id: string;
  name: string;
  email: string;
  addresses: Address[];
};

export type CartItem = { product: Product; quantity: number };

export type CartSummary = {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  discount: number;
  deliveryCharge: number;
  total: number;
};

export type OrderStatus = 'placed' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export type Order = {
  _id: string;
  items: { product: string; title: string; image?: string; price: number; quantity: number }[];
  shippingAddress: Omit<Address, '_id' | 'isDefault'>;
  paymentMethod: 'COD' | 'RAZORPAY';
  paymentStatus: 'pending' | 'paid' | 'failed';
  status: OrderStatus;
  subtotal: number;
  discount: number;
  deliveryCharge: number;
  total: number;
  createdAt: string;
};

export type Review = {
  _id: string;
  user: { _id: string; name: string };
  rating: number;
  comment: string;
  createdAt: string;
};

export type ProductQuery = {
  search?: string;
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  featured?: 'true';
  sort?: 'popular' | 'price_asc' | 'price_desc' | 'rating' | 'newest';
  page?: number;
  limit?: number;
};

export type ProductList = {
  items: Product[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type ProductFilters = {
  categories: string[];
  brands: string[];
  price: { min: number; max: number };
};
