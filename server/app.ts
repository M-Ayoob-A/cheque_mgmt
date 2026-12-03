import express /*, { type Response, type Request }*/ from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
//import morgan, { type FormatFn } from 'morgan'
//import data from './data.ts';
import chequesRouter from './controllers/chequesController.ts';
import customerRouter from './controllers/customersController.ts';
import userRouter from './controllers/usersController.ts';
import loginRouter from './controllers/loginController.ts';
import logRouter from './controllers/logsController.ts';
import dotenv from 'dotenv';

import tokenExtractor from './middleware/tokenExtractor.ts';

import path from 'path';
import { fileURLToPath } from 'url';


const app = express();
app.use(express.json());
app.use(cors());

dotenv.config();
const MONGODB_URI =
  process.env.NODE_ENV === 'test'
    ? process.env.TEST_MONGODB_URI
    : process.env.MONGODB_URI;

if (MONGODB_URI) {
  mongoose
    .connect(MONGODB_URI, { family: 4 })
    .then(() => {
      console.log('Connected to MongoDB');
    })
    .catch(() => {
      console.log('Error: Failed to connect to mongoose');
    });
} else {
  console.log('Error: Mongoose URI not found');
}

app.use('/api/cheques', tokenExtractor, chequesRouter);
app.use('/api/customers', tokenExtractor, customerRouter);
app.use('/api/users', tokenExtractor, userRouter);
app.use('/api/login', loginRouter);
app.use('/api/activity', tokenExtractor, logRouter);


const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientDist = path.join(__dirname, '..', 'client', 'dist');

app.use(express.static(clientDist));
app.get('/api/{*splat}', (_req, res) => res.status(404).json({ error: 'Unknown API call' }));
app.get('/{*splat}', (_req, res) => {
  res.sendFile(path.join(clientDist, 'index.html'));
});
/*
app.get('/customers', (_req, res) => {
  res.json(data.custData)
})

app.get('/customer:id', (_req, res) => {
  res.json("Specific customer")
})
*/

export default app;
