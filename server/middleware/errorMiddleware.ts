import { type Response, type Request, type NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { ZodError } from 'zod';

const { MongoServerError } = mongoose.mongo;

const errorMiddleware = (
  error: unknown,
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  if (error instanceof ZodError) {
    console.log(error.issues);
    res.status(400).send({ error: error.issues[0]?.message });
  } else if (error instanceof jwt.JsonWebTokenError) {
    res.status(401).json({ error: 'invalid token' });
  } else if (error instanceof MongoServerError && error.code === 11000) {
    console.log(error.message);
    const field = Object.keys(error.keyPattern ?? {})[0];
    res.status(409).json({ error: `${field} already in use` });
  } else {
    console.log(error);
    next(error);
  }
};

export default errorMiddleware;
