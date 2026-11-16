import { Schema, model, type InferSchemaType /*, Types*/ } from 'mongoose';
//import type { MUserType } from './user.ts';

const logSchema = new Schema(
  {
    timestamp: {
      type: String,
      required: true,
    },
    action: {
      type: String,
      required: true,
    },
    by: {
      type: String,
      required: true,
    },
  },
  {
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (_document, returnedObject: Record<string, any>) => {
        returnedObject.id = returnedObject._id.toString();
        delete returnedObject._id;
        return returnedObject;
      },
    },
  }
);

export type MLogType = InferSchemaType<typeof logSchema>; /* & {
  by: Types.ObjectId | MUserType; 
};      <------ This was from when the 'by' field was a ObjectID reference to the user who performed the action*/
export const LogModel = model<MLogType>('Log', logSchema);

export const createLog = (
  username: string | undefined,
  description: string
) => {
  LogModel.create({
    timestamp: new Date().toISOString(),
    action: description,
    by: username || 'unknown',
  });
};
