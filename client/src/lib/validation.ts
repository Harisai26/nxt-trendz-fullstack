import { z } from 'zod';

const email = z.string().trim().email('Enter a valid email');

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password'),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  email,
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export const addressSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter the full name'),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'),
  line1: z.string().trim().min(3, 'Enter the address'),
  line2: z.string().trim().optional(),
  city: z.string().trim().min(2, 'Enter the city'),
  state: z.string().trim().min(2, 'Enter the state'),
  pincode: z.string().regex(/^\d{6}$/, 'Enter a valid 6-digit pincode'),
  isDefault: z.boolean(),
});

export const reviewSchema = z.object({
  rating: z.number().min(1, 'Pick a star rating').max(5),
  comment: z.string().trim().min(3, 'Write a few words').max(500),
});

export function validate<T>(schema: z.ZodType<T>, values: unknown) {
  const result = schema.safeParse(values);
  if (result.success) return { data: result.data, errors: {} as Record<string, string> };

  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const field = String(issue.path[0] ?? 'form');
    if (!errors[field]) errors[field] = issue.message;
  }
  return { data: undefined, errors };
}
