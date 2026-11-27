import type { TaskPriority, TaskStatus } from './task'

export type TaskSortField = 'createdAt' | 'updatedAt' | 'priority'
export type TaskSortDirection = 'asc' | 'desc'

export interface TaskViewState {
  search: string
  statuses: TaskStatus[]
  priorities: TaskPriority[]
  sortField: TaskSortField
  sortDirection: TaskSortDirection
}
