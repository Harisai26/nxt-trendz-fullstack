import jwt from 'jsonwebtoken';
import { CookieOptions, Response } from 'express';
import { env } from '../config/env';

const isProd = env.NODE_ENV === 'production';

const baseOptions: CookieOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite: isProd ? 'none' : 'lax',
};

export const setAuthCookie = (res: Response, userId: string) => {
  const token = jwt.sign({}, env.JWT_SECRET, { subject: userId, expiresIn: '7d' });
  res.cookie('token', token, { ...baseOptions, maxAge: 7 * 24 * 60 * 60 * 1000 });
};

export const clearAuthCookie = (res: Response) => {
  res.clearCookie('token', baseOptions);
};
