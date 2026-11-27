import { describe, expect, it } from 'vitest'
import type { Task } from '../types/task'
import type { TaskViewState } from '../types/taskView'
import { filterAndSortTasks, parseViewState, toQueryString } from './tasks'

const tasks: Task[] = [
  { id: '1', title: 'Design screen', description: 'Create the dashboard', status: 'Backlog', priority: 'High', assignee: 'Ada', tags: ['UI'], createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-02T00:00:00.000Z' },
  { id: '2', title: 'Fix API', description: 'Resolve timeout', status: 'In Progress', priority: 'Low', assignee: null, tags: [], createdAt: '2026-02-01T00:00:00.000Z', updatedAt: '2026-02-02T00:00:00.000Z' },
]

const defaultView: TaskViewState = { search: '', statuses: [], priorities: [], sortField: 'updatedAt', sortDirection: 'desc' }

describe('task filtering and sorting', () => {
  it('combines status, priority and text filters', () => {
    const result = filterAndSortTasks(tasks, { ...defaultView, search: 'api', statuses: ['In Progress'], priorities: ['Low'] })
    expect(result.map((task) => task.id)).toEqual(['2'])
  })

  it('searches title and description', () => {
    expect(filterAndSortTasks(tasks, { ...defaultView, search: 'dashboard' })).toHaveLength(1)
  })

  it('sorts priority ascending', () => {
    const result = filterAndSortTasks(tasks, { ...defaultView, sortField: 'priority', sortDirection: 'asc' })
    expect(result.map((task) => task.id)).toEqual(['2', '1'])
  })

  it('round trips URL view parameters', () => {
    const view: TaskViewState = { search: 'screen', statuses: ['Backlog'], priorities: ['High'], sortField: 'createdAt', sortDirection: 'asc' }
    expect(parseViewState(new URLSearchParams(toQueryString(view)))).toEqual(view)
  })
})
