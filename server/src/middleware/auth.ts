import jwt from 'jsonwebtoken';
import { RequestHandler } from 'express';
import { env } from '../config/env';
import { ApiError } from '../utils/ApiError';

export const protect: RequestHandler = (req, _res, next) => {
  const token = req.cookies?.token;
  if (!token) throw new ApiError(401, 'Please log in to continue');
  try {
    req.userId = jwt.verify(token, env.JWT_SECRET).sub as string;
  } catch {
    throw new ApiError(401, 'Session expired, please log in again');
  }
  next();
};
