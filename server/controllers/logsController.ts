import { LogModel } from '../models/log.ts';
import express, {
  /*type NextFunction,*/ type Response,
  type Request,
} from 'express';
import errorMiddleware from '../middleware/errorMiddleware.ts';

const logRouter = express.Router();

logRouter.get('/', async (_req: Request, res: Response) => {
  const cheques = await LogModel.find({}).populate('by', { name: 1 });
  res.status(200).json(cheques);
});

logRouter.use(errorMiddleware);

export default logRouter;
