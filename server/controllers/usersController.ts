import { UserModel } from '../models/user.ts';
import express, { type NextFunction, type Response, type Request } from 'express';
import bcrypt from 'bcrypt'
import errorMiddleware from '../middleware/errorMiddleware.ts';
import { createLog } from '../models/log.ts';

const adminAuthCheck = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await UserModel.findById(req.userId);
    if (user?.admin) {
      next()
    } else {
      console.log("usersController: ", user?.admin, user)
      res.status(403).json({ error: 'Unauthorised' })
      return
    }
  } catch (err: unknown) {
    next(err)
  }
}

const userRouter = express.Router()

userRouter.use(adminAuthCheck)

userRouter.get('/', async (_req: Request, res: Response) => {
  const users = await UserModel.find({}).select(['username', 'admin', 'active'])
  
  res.status(200).json(users)
})

userRouter.post('/', async (req: Request, res: Response) => {
  //const user = request.user
  const reqbody = req.body
  console.log(reqbody)

  const passwordHash = await bcrypt.hash(reqbody.pin, 10)

  const user = new UserModel({
    name: reqbody.name,
    username: reqbody.username,
    passwordHash: passwordHash,
    admin: reqbody.admin
  })

  const newUser = await user.save()

  res.status(201).json(newUser)

  createLog(req.username, `User '${reqbody.username}' created`)
})

userRouter.patch('/setrole/:id', async (req: Request, res: Response) => {
  
  const modifiedUser = await UserModel.findById(req.params.id);

  if (!modifiedUser) {
    res.status(404).send("Could not find document")
    return
  };

  modifiedUser.admin = !modifiedUser.admin
  modifiedUser.save()

  res.status(204).send("Successfully altered admin status")

  const successMessage = modifiedUser.admin ? `Admin status given to '${modifiedUser.username}'`
                                            : `Admin status removed from '${modifiedUser.username}'`

  createLog(req.username, successMessage)
})

userRouter.patch('/setstatus/:id', async (req: Request, res: Response) => {
  
  const modifiedUser = await UserModel.findById(req.params.id);

  if (!modifiedUser) {
    res.status(404).send("Could not find document")
    return
  };

  modifiedUser.active = !modifiedUser.active
  modifiedUser.save()

  res.status(204).send("Successfully altered activity status")

  const successMessage = modifiedUser.active ? `${modifiedUser.username}'s account unlocked`
                                            : `${modifiedUser.username}'s account locked`

  createLog(req.username, successMessage)
})

userRouter.delete('/:id', async (req: Request, res: Response) => {
  
  const deletedUser = await UserModel.findByIdAndDelete(req.params.id);

  if (!deletedUser) {
    res.status(404).send("Could not find document")
    return
  };

  res.status(204).send("Successfully deleted")
  createLog(req.username, `User '${deletedUser.username}' deleted`)
})

/*
custRouter.put('/:id', customerParser, async (req: Request, res: Response) => {
  //const user = request.user <, {}, MCustomerType>
  const reqbody: MCustomerType = req.body
  console.log(reqbody)

  let customerToUpdate = await CustomerModel.findById(req.params.id)

  if (!customerToUpdate) {
    res.status(400).json({ error: 'Invalid blog ID' })
  } else {
    customerToUpdate.set(reqbody)
    const newCustomer = await customerToUpdate.save()
    res.status(201).json(newCustomer)
  }
})

custRouter.delete('/:id', async (req: Request, res: Response) => {
  //const deletedCustomer = 
  await CustomerModel.findByIdAndDelete(req.params.id)
  //if (deletedCustomer) res.status(404).send("Could not find customer")
  res.status(201).send()
})
*/
userRouter.use(errorMiddleware)

export default userRouter