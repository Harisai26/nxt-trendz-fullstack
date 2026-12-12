import { Request, Response } from 'express';
import { z } from 'zod';
import { User } from '../models/User';
import { ApiError } from '../utils/ApiError';

const profileSchema = z.object({ name: z.string().trim().min(2, 'Name is too short').max(60) });

const addressSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter the full name'),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'),
  line1: z.string().trim().min(3, 'Enter the address'),
  line2: z.string().trim().optional(),
  city: z.string().trim().min(2, 'Enter the city'),
  state: z.string().trim().min(2, 'Enter the state'),
  pincode: z.string().regex(/^\d{6}$/, 'Enter a valid 6-digit pincode'),
  isDefault: z.boolean().optional(),
});

const getUser = async (req: Request) => {
  const user = await User.findById(req.userId);
  if (!user) throw new ApiError(401, 'User not found');
  return user;
};

export const updateProfile = async (req: Request, res: Response) => {
  const { name } = profileSchema.parse(req.body);
  const user = await getUser(req);
  user.name = name;
  await user.save();
  res.json({ user: { _id: user._id, name: user.name, email: user.email, addresses: user.addresses } });
};

export const addAddress = async (req: Request, res: Response) => {
  const data = addressSchema.parse(req.body);
  const user = await getUser(req);
  const makeDefault = data.isDefault || user.addresses.length === 0;
  if (makeDefault) user.addresses.forEach((a) => (a.isDefault = false));
  user.addresses.push({ ...data, isDefault: makeDefault });
  await user.save();
  res.status(201).json({ addresses: user.addresses });
};

export const updateAddress = async (req: Request, res: Response) => {
  const data = addressSchema.parse(req.body);
  const user = await getUser(req);
  const address = user.addresses.id(req.params.id as string);
  if (!address) throw new ApiError(404, 'Address not found');
  if (data.isDefault) user.addresses.forEach((a) => (a.isDefault = false));
  address.set(data);
  await user.save();
  res.json({ addresses: user.addresses });
};

export const removeAddress = async (req: Request, res: Response) => {
  const user = await getUser(req);
  const address = user.addresses.id(req.params.id as string);
  if (!address) throw new ApiError(404, 'Address not found');
  const wasDefault = address.isDefault;
  address.deleteOne();
  if (wasDefault && user.addresses.length > 0) user.addresses[0].isDefault = true;
  await user.save();
  res.json({ addresses: user.addresses });
};
