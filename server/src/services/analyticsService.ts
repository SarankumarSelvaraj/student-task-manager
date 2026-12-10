import { Types } from 'mongoose'
import { TaskModel } from '../models/Task.js'
import { startOfUtcDay } from '../utils/date.js'

interface CountGroup {
  _id: string
  count: number
}

interface WeeklyCount {
  _id: string
  count: number
}

export async function getAnalyticsOverview(userId: string) {
  const userObjectId = new Types.ObjectId(userId)
  const today = startOfUtcDay()
  const weekStart = new Date(today)
  weekStart.setUTCDate(weekStart.getUTCDate() - 6)

  const [statusGroups, subjectGroups, priorityGroups, weeklyGroups] = await Promise.all([
    TaskModel.aggregate<CountGroup>([
      { $match: { userId: userObjectId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    TaskModel.aggregate<CountGroup>([
      { $match: { userId: userObjectId } },
      {
        $group: {
          _id: { $cond: [{ $eq: ['$subject', ''] }, 'General', '$subject'] },
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1, _id: 1 } },
    ]),
    TaskModel.aggregate<CountGroup>([
      { $match: { userId: userObjectId } },
      { $group: { _id: '$priority', count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    TaskModel.aggregate<WeeklyCount>([
      {
        $match: {
          userId: userObjectId,
          status: 'Completed',
          completedAt: { $gte: weekStart, $lte: new Date() },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: '%Y-%m-%d',
              date: '$completedAt',
              timezone: 'UTC',
            },
          },
          count: { $sum: 1 },
        },
      },
    ]),
  ])

  const statusCounts = Object.fromEntries(statusGroups.map(({ _id, count }) => [_id, count]))
  const total = statusGroups.reduce((sum, group) => sum + group.count, 0)
  const completed = statusCounts.Completed ?? 0
  const weeklyCounts = new Map(weeklyGroups.map(({ _id, count }) => [_id, count]))
  const weeklyCompletion = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart)
    date.setUTCDate(weekStart.getUTCDate() + index)
    const dateKey = date.toISOString().slice(0, 10)

    return {
      date: dateKey,
      completed: weeklyCounts.get(dateKey) ?? 0,
    }
  })

  return {
    completionPercentage: total === 0 ? 0 : Math.round((completed / total) * 100),
    completedVsPending: {
      completed,
      pending: total - completed,
    },
    statusDistribution: {
      pending: statusCounts.Pending ?? 0,
      inProgress: statusCounts['In Progress'] ?? 0,
      completed,
    },
    weeklyCompletion,
    subjectDistribution: subjectGroups.map(({ _id, count }) => ({
      subject: _id,
      count,
    })),
    priorityDistribution: priorityGroups.map(({ _id, count }) => ({
      priority: _id,
      count,
    })),
  }
}
