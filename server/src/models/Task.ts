import { model, Schema, Types, type HydratedDocument } from 'mongoose'
import {
  TASK_CATEGORIES,
  TASK_PRIORITIES,
  TASK_STATUSES,
  type TaskCategory,
  type TaskPriority,
  type TaskStatus,
} from '../utils/constants.js'

export interface ITask {
  userId: Types.ObjectId
  title: string
  description: string
  subject: string
  category: TaskCategory
  dueDate: Date
  priority: TaskPriority
  status: TaskStatus
  completedAt: Date | null
  createdAt: Date
  updatedAt: Date
}

const taskSchema = new Schema<ITask>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 160,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 4000,
      default: '',
    },
    subject: {
      type: String,
      trim: true,
      maxlength: 100,
      default: 'General',
    },
    category: {
      type: String,
      enum: TASK_CATEGORIES,
      default: 'Task',
      required: true,
    },
    dueDate: {
      type: Date,
      required: true,
    },
    priority: {
      type: String,
      enum: TASK_PRIORITIES,
      default: 'Medium',
      required: true,
    },
    status: {
      type: String,
      enum: TASK_STATUSES,
      default: 'Pending',
      required: true,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
)

taskSchema.index({ userId: 1, dueDate: 1 })
taskSchema.index({ userId: 1, status: 1 })
taskSchema.index({ userId: 1, category: 1 })

export const TaskModel = model<ITask>('Task', taskSchema)
export type TaskDocument = HydratedDocument<ITask>
