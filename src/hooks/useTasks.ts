import { useState } from 'react'
import type { Task, TaskDraft, TaskStatus, TaskPriority } from '../types/task'
import { createTaskId, isTask } from '../utils/tasks'

const STORAGE_KEY = 'team-workflow.tasks'
const SCHEMA_VERSION = 1

interface StoredTasks { schemaVersion: number; tasks: Task[] }

function migrateTask(value: unknown): Task | null {
  if (!value || typeof value !== 'object') return null
  const old = value as Record<string, unknown>
  const now = new Date().toISOString()
  const status = old.status
  const priority = old.priority

  if (typeof old.id !== 'string' || typeof old.title !== 'string' || typeof old.description !== 'string' ||
      (status !== 'Backlog' && status !== 'In Progress' && status !== 'Done') ||
      (priority !== 'Low' && priority !== 'Medium' && priority !== 'High')) return null

  return {
    id: old.id,
    title: old.title,
    description: old.description,
    status,
    priority: priority as TaskPriority,
    assignee: typeof old.assignee === 'string' ? old.assignee : typeof old.assigneeId === 'string' ? old.assigneeId : null,
    tags: Array.isArray(old.tags) ? old.tags.filter((tag): tag is string => typeof tag === 'string') : [],
    createdAt: typeof old.createdAt === 'string' ? old.createdAt : now,
    updatedAt: typeof old.updatedAt === 'string' ? old.updatedAt : now,
  }
}

function loadTasks(): { tasks: Task[]; error: string | null; migrated: boolean } {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return { tasks: [], error: null, migrated: false }

    const parsed: unknown = JSON.parse(stored)
    if (Array.isArray(parsed)) {
      const migrated = parsed.map(migrateTask).filter((task): task is Task => task !== null)
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ schemaVersion: SCHEMA_VERSION, tasks: migrated } satisfies StoredTasks))
      return { tasks: migrated, error: null, migrated: true }
    }

    if (parsed && typeof parsed === 'object') {
      const storedTasks = parsed as Record<string, unknown>
      if (Array.isArray(storedTasks.tasks)) {
        if (storedTasks.schemaVersion !== SCHEMA_VERSION) {
          const migrated = storedTasks.tasks.map(migrateTask).filter((task): task is Task => task !== null)
          localStorage.setItem(STORAGE_KEY, JSON.stringify({ schemaVersion: SCHEMA_VERSION, tasks: migrated } satisfies StoredTasks))
          return { tasks: migrated, error: null, migrated: true }
        }
        return { tasks: storedTasks.tasks.filter(isTask), error: null, migrated: false }
      }
    }

    return { tasks: [], error: 'Saved task data is corrupted. Starting with an empty board.', migrated: false }
  } catch {
    return { tasks: [], error: 'Task storage is unavailable or could not be read.', migrated: false }
  }
}

export function useTasks() {
  const [initial] = useState(loadTasks)
  const [tasks, setTasks] = useState<Task[]>(initial.tasks)
  const [storageError, setStorageError] = useState<string | null>(initial.error)
  const [migrationMessage] = useState<string | null>(initial.migrated ? 'Saved tasks were successfully migrated.' : null)

  const persist = (nextTasks: Task[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ schemaVersion: SCHEMA_VERSION, tasks: nextTasks } satisfies StoredTasks))
      setStorageError(null)
    } catch {
      setStorageError('Tasks could not be saved in browser storage.')
    }
  }

  const createTask = (draft: TaskDraft) => {
    const now = new Date().toISOString()
    const task: Task = { ...draft, id: createTaskId(), createdAt: now, updatedAt: now }
    setTasks((current) => {
      const nextTasks = [...current, task]
      persist(nextTasks)
      return nextTasks
    })
  }

  const updateTask = (id: string, updates: Partial<TaskDraft>) => {
    setTasks((current) => {
      const nextTasks = current.map((task) => task.id === id ? { ...task, ...updates, updatedAt: new Date().toISOString() } : task)
      persist(nextTasks)
      return nextTasks
    })
  }

  const updateTaskStatus = (id: string, status: TaskStatus) => {
    updateTask(id, { status })
  }

  return { tasks, createTask, updateTask, updateTaskStatus, storageError, migrationMessage }
}
