import { Types } from 'mongoose'
import { TaskModel } from '../models/Task.js'
import { startOfUtcDay } from '../utils/date.js'
import { serializeTask } from './taskService.js'

interface DashboardCounts {
  total: number
  pending: number
  inProgress: number
  completed: number
  overdue: number
}

export async function getDashboardStats(userId: string) {
  const today = startOfUtcDay()
  const [counts = { total: 0, pending: 0, inProgress: 0, completed: 0, overdue: 0 }] =
    await TaskModel.aggregate<DashboardCounts>([
      { $match: { userId: new Types.ObjectId(userId) } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          pending: { $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, 1, 0] } },
          inProgress: { $sum: { $cond: [{ $eq: ['$status', 'In Progress'] }, 1, 0] } },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] } },
          overdue: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $ne: ['$status', 'Completed'] },
                    { $lt: ['$dueDate', today] },
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
    ])

  return {
    ...counts,
    completionPercentage:
      counts.total === 0 ? 0 : Math.round((counts.completed / counts.total) * 100),
  }
}

export async function getUpcomingTasks(userId: string) {
  const today = startOfUtcDay()
  const tasks = await TaskModel.find({
    userId: new Types.ObjectId(userId),
    dueDate: { $gte: today },
    status: { $ne: 'Completed' },
  })
    .sort({ dueDate: 1 })
    .limit(10)

  return tasks.map(serializeTask)
}

export async function getRecentTasks(userId: string) {
  const tasks = await TaskModel.find({ userId: new Types.ObjectId(userId) })
    .sort({ createdAt: -1 })
    .limit(6)

  return tasks.map(serializeTask)
}
