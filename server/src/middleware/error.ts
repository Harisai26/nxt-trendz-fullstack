import { ErrorRequestHandler, RequestHandler } from 'express';
import mongoose from 'mongoose';
import { ZodError } from 'zod';
import { ApiError } from '../utils/ApiError';

export const notFound: RequestHandler = (req, res) => {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ZodError) {
    const errors = Object.fromEntries(err.issues.map((i) => [i.path.join('.') || 'form', i.message]));
    return res.status(400).json({ message: 'Validation failed', errors });
  }
  if (err instanceof ApiError) return res.status(err.statusCode).json({ message: err.message });
  if (err instanceof mongoose.Error.CastError) return res.status(400).json({ message: 'Invalid id' });
  if (err?.code === 11000) return res.status(409).json({ message: 'Already exists' });
  console.error(err);
  res.status(500).json({ message: 'Something went wrong' });
};
