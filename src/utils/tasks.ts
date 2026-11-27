import type { Task, TaskPriority, TaskStatus } from '../types/task'
import type { TaskViewState } from '../types/taskView'

export function createTaskId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }

  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export function formatRelativeTime(timestamp: string): string {
  const elapsed = Date.now() - new Date(timestamp).getTime()
  if (!Number.isFinite(elapsed) || elapsed < 0) return 'just now'

  const minutes = Math.floor(elapsed / 60_000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes}m ago`

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`

  const days = Math.floor(hours / 24)
  if (days < 30) return `${days}d ago`

  const months = Math.floor(days / 30)
  return `${months}mo ago`
}

export function isTask(value: unknown): value is Task {
  if (!value || typeof value !== 'object') return false

  const task = value as Record<string, unknown>
  return (
    typeof task.id === 'string' &&
    typeof task.title === 'string' &&
    typeof task.description === 'string' &&
    (task.status === 'Backlog' || task.status === 'In Progress' || task.status === 'Done') &&
    (task.priority === 'Low' || task.priority === 'Medium' || task.priority === 'High') &&
    (typeof task.assignee === 'string' || task.assignee === null) &&
    Array.isArray(task.tags) && task.tags.every((tag) => typeof tag === 'string') &&
    typeof task.createdAt === 'string' &&
    typeof task.updatedAt === 'string'
  )
}

export function filterAndSortTasks(tasks: Task[], view: TaskViewState): Task[] {
  const search = view.search.trim().toLowerCase()
  const filtered = tasks.filter((task) => {
    const matchesSearch = !search || task.title.toLowerCase().includes(search) || task.description.toLowerCase().includes(search)
    const matchesStatus = view.statuses.length === 0 || view.statuses.includes(task.status)
    const matchesPriority = view.priorities.length === 0 || view.priorities.includes(task.priority)
    return matchesSearch && matchesStatus && matchesPriority
  })

  return [...filtered].sort((left, right) => {
    const rank: Record<TaskPriority, number> = { Low: 1, Medium: 2, High: 3 }
    const comparison = view.sortField === 'priority'
      ? rank[left.priority] - rank[right.priority]
      : new Date(left[view.sortField]).getTime() - new Date(right[view.sortField]).getTime()

    return view.sortDirection === 'asc' ? comparison : -comparison
  })
}

export function parseViewState(searchParams: URLSearchParams): TaskViewState {
  const statuses = (searchParams.get('status')?.split(',') ?? []).filter(
    (value): value is TaskStatus => value === 'Backlog' || value === 'In Progress' || value === 'Done',
  )
  const priorities = (searchParams.get('priority')?.split(',') ?? []).filter(
    (value): value is TaskPriority => value === 'Low' || value === 'Medium' || value === 'High',
  )

  const sortField = searchParams.get('sort')
  const sortDirection = searchParams.get('direction')

  return {
    search: searchParams.get('q') ?? '',
    statuses,
    priorities,
    sortField: sortField === 'createdAt' || sortField === 'priority' ? sortField : 'updatedAt',
    sortDirection: sortDirection === 'asc' ? 'asc' : 'desc',
  }
}

export function toQueryString(view: TaskViewState): string {
  const params = new URLSearchParams()
  if (view.search) params.set('q', view.search)
  if (view.statuses.length) params.set('status', view.statuses.join(','))
  if (view.priorities.length) params.set('priority', view.priorities.join(','))
  params.set('sort', view.sortField)
  params.set('direction', view.sortDirection)
  return params.toString()
}

export function toggleArrayValue<T>(values: T[], value: T): T[] {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value]
}
