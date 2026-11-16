import { ChequeModel, type MChequeType } from '../models/cheque.ts';
import { ChequeSchema } from '../types.ts';
import express, {
  type Response,
  type Request,
  type NextFunction,
} from 'express';
import { CustomerModel } from '../models/customer.ts';
import errorMiddleware from '../middleware/errorMiddleware.ts';
import { createLog } from '../models/log.ts';
//import tokenExtractor from '../middleware/tokenExtractor.ts';

const chequeParser = (req: Request, _res: Response, next: NextFunction) => {
  try {
    ChequeSchema.parse(req.body);
    console.log(req.userId);
    next();
  } catch (err: unknown) {
    next(err);
  }
};

const chequeRouter = express.Router();

//chequeRouter.use(tokenExtractor)

chequeRouter.get('/', async (_req: Request, res: Response<MChequeType[]>) => {
  // query params are date, company
  //res.json(data.chequeData)
  const cheques = await ChequeModel.find({}).populate('customer', {
    name: 1,
    id: 1,
  });

  res.status(200).json(cheques);
  //createLog(req.userId, "Cheque data retrieved from server")
});

chequeRouter.get('/:id', async (req: Request, res: Response) => {
  const cheque = await ChequeModel.findById(req.params.id);

  if (cheque) {
    res.status(200).json(cheque);
  } else {
    res.status(404).json({ error: 'Cannot find cheque with the specified ID' });
  }
});

chequeRouter.post('/', chequeParser, async (req: Request, res: Response) => {
  //const user = request.user
  const reqbody = req.body;

  const cheque = new ChequeModel({
    amount: reqbody.amount,
    number: reqbody.number,
    customer: reqbody.customer,
    submitted: false,
    agent: reqbody.agent,
    bank: reqbody.bank,
    branch: reqbody.branch,
    realisation_date: reqbody.realisation_date,
    issue_date: reqbody.issue_date,
    notes: reqbody.notes,
  });

  const newCheque = await cheque.save();
  res.status(201).json(newCheque);

  createLog(req.username, `Cheque #${reqbody.number} created`);
});

chequeRouter.put('/:id/realdate', async (req: Request, res: Response) => {
  //const user = request.user
  const newdate = req.body.date;

  const chequeToUpdate = await ChequeModel.findById(req.params.id);

  if (!chequeToUpdate) {
    res.status(404).json({ error: 'Invalid cheque ID' });
  } else if (Number.isNaN(Date.parse(newdate))) {
    res.status(400).json({ error: 'Please enter a valid realisation date' });
  } else if (new Date(newdate) < new Date(chequeToUpdate.issue_date)) {
    res
      .status(400)
      .json({
        error: "New realisation date must be after the cheque's issue date",
      });
  } else {
    chequeToUpdate.realisation_date = newdate;
    await chequeToUpdate.save();
    res.status(204).send('Successfully updated realisation date');
    createLog(
      req.username,
      `Realisation date updated for cheque #${chequeToUpdate.number} updated to ${newdate}`
    );
  }
});

chequeRouter.put('/:id/submit', async (req: Request, res: Response) => {
  //const user = request.user

  let chequeToUpdate = await ChequeModel.findById(req.params.id);

  if (!chequeToUpdate) {
    res.status(404).json({ error: 'Invalid cheque ID' });
  } /*else if (chequeToUpdate.submitted) {
    res.status(400).json({ error: 'Cheque already marked as submitted' })
  }*/ else {
    chequeToUpdate.submitted = !chequeToUpdate.submitted;
    await chequeToUpdate.save();
    res.status(204).send('Successfully updated cheque status');
    if (chequeToUpdate.submitted) {
      createLog(req.username, `Cheque #${chequeToUpdate.number} deposited`);
    } else {
      createLog(
        req.username,
        `Deposit undone for Cheque #${chequeToUpdate.number}`
      );
    }
  }
});

chequeRouter.delete('/:id', async (req: Request, res: Response) => {
  const deletedCheque = await ChequeModel.findByIdAndDelete(req.params.id);
  if (!deletedCheque) {
    res.status(404).send('Could not find document');
    return;
  }

  const remainingCheques = await ChequeModel.find({
    customer: deletedCheque.customer,
  });

  if (!remainingCheques.length)
    await CustomerModel.findByIdAndDelete(deletedCheque.customer);

  res.status(204).send('Successfully deleted');

  createLog(req.username, `Cheque #${deletedCheque.number} deleted`);
});

chequeRouter.use(errorMiddleware);

export default chequeRouter;
