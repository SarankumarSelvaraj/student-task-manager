import { model, Schema, type HydratedDocument } from 'mongoose'

export interface IUser {
  name: string
  email: string
  password: string
  createdAt: Date
  updatedAt: Date
}

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
    password: {
      type: String,
      required: true,
      select: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_document, value: Record<string, unknown>) => {
        delete value.password
        return value
      },
    },
  },
)

export const UserModel = model<IUser>('User', userSchema)
export type UserDocument = HydratedDocument<IUser>
