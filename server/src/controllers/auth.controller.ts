import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { z } from 'zod';
import { User } from '../models/User';
import { ApiError } from '../utils/ApiError';
import { clearAuthCookie, setAuthCookie } from '../utils/token';

const email = z.string().trim().toLowerCase().email('Enter a valid email');

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name is too short').max(60),
  email,
  password: z.string().min(8, 'Password must be at least 8 characters').max(72),
});

const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required'),
});

const publicUser = (u: InstanceType<typeof User>) => ({
  _id: u._id,
  name: u.name,
  email: u.email,
  addresses: u.addresses,
});

export const register = async (req: Request, res: Response) => {
  const data = registerSchema.parse(req.body);
  if (await User.exists({ email: data.email })) {
    throw new ApiError(409, 'An account with this email already exists');
  }
  const user = await User.create({
    name: data.name,
    email: data.email,
    password: await bcrypt.hash(data.password, 12),
  });
  setAuthCookie(res, user.id);
  res.status(201).json({ user: publicUser(user) });
};

export const login = async (req: Request, res: Response) => {
  const data = loginSchema.parse(req.body);
  const user = await User.findOne({ email: data.email }).select('+password');
  if (!user || !(await bcrypt.compare(data.password, user.password))) {
    throw new ApiError(401, 'Invalid email or password');
  }
  setAuthCookie(res, user.id);
  res.json({ user: publicUser(user) });
};

export const logout = (_req: Request, res: Response) => {
  clearAuthCookie(res);
  res.json({ message: 'Logged out' });
};

export const me = async (req: Request, res: Response) => {
  const user = await User.findById(req.userId);
  if (!user) throw new ApiError(401, 'User not found');
  res.json({ user: publicUser(user) });
};
