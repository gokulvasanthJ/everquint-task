import { useEffect, useMemo, useState, type ChangeEvent } from 'react'
import { Button, Toast } from '../../components/ui'
import { useTasks } from '../../hooks/useTasks'
import type { Task, TaskDraft, TaskPriority, TaskStatus } from '../../types/task'
import type { TaskSortDirection, TaskSortField, TaskViewState } from '../../types/taskView'
import { filterAndSortTasks, parseViewState, toggleArrayValue, toQueryString } from '../../utils/tasks'
import { TaskForm } from './components/TaskForm'
import { WorkflowBoard } from './components/WorkflowBoard'
import styles from './tasks.module.css'

const statusOptions: TaskStatus[] = ['Backlog', 'In Progress', 'Done']
const priorityOptions: TaskPriority[] = ['Low', 'Medium', 'High']

export function TeamWorkflowBoard() {
  const { tasks, createTask, updateTask, updateTaskStatus, storageError, migrationMessage } = useTasks()
  const [formOpen, setFormOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [view, setView] = useState<TaskViewState>(() => parseViewState(new URLSearchParams(window.location.search)))

  useEffect(() => {
    const handlePopState = () => setView(parseViewState(new URLSearchParams(window.location.search)))
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  useEffect(() => {
    const query = toQueryString(view)
    const nextUrl = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`
    if (`${window.location.pathname}${window.location.search}${window.location.hash}` !== nextUrl) {
      window.history.pushState(null, '', nextUrl)
    }
  }, [view])

  const openCreateForm = () => {
    setEditingTask(null)
    setFormOpen(true)
  }

  const openEditForm = (task: Task) => {
    setEditingTask(task)
    setFormOpen(true)
  }

  const closeForm = () => {
    setFormOpen(false)
    setEditingTask(null)
  }

  const handleSubmit = (draft: TaskDraft) => {
    if (editingTask) updateTask(editingTask.id, draft)
    else createTask(draft)
    closeForm()
  }

  const filteredTasks = useMemo(() => filterAndSortTasks(tasks, view), [tasks, view])
  const filtersActive = Boolean(view.search || view.statuses.length || view.priorities.length)

  const toggleStatus = (status: TaskStatus) => {
    setView((current) => ({ ...current, statuses: toggleArrayValue(current.statuses, status) }))
  }

  const togglePriority = (priority: TaskPriority) => {
    setView((current) => ({ ...current, priorities: toggleArrayValue(current.priorities, priority) }))
  }

  const clearFilters = () => setView((current) => ({ ...current, search: '', statuses: [], priorities: [] }))

  return (
    <main className={styles.appMain}>
      {storageError && <div className={styles.storageError}><Toast variant="error">{storageError}</Toast></div>}
      {migrationMessage && <div className={styles.storageError}><Toast variant="success">{migrationMessage}</Toast></div>}

      <header className={styles.appHeader}>
        <h1 className={styles.appTitle}>Team Workflow</h1>
        <Button onClick={openCreateForm}>Add Task</Button>
      </header>

      <section className={styles.toolbar} aria-label="Task filters and sorting">
        <div className={styles.searchField}>
          <label htmlFor="task-search">Search tasks</label>
          <input
            id="task-search"
            type="search"
            value={view.search}
            onChange={(event: ChangeEvent<HTMLInputElement>) => setView((current) => ({ ...current, search: event.target.value }))}
            placeholder="Search title or description"
          />
        </div>

        <fieldset className={styles.filterGroup}>
          <legend>Status</legend>
          {statusOptions.map((status) => (
            <label key={status} className={styles.checkLabel}>
              <input type="checkbox" checked={view.statuses.includes(status)} onChange={() => toggleStatus(status)} />
              {status}
            </label>
          ))}
        </fieldset>

        <fieldset className={styles.filterGroup}>
          <legend>Priority</legend>
          {priorityOptions.map((priority) => (
            <label key={priority} className={styles.checkLabel}>
              <input type="checkbox" checked={view.priorities.includes(priority)} onChange={() => togglePriority(priority)} />
              {priority}
            </label>
          ))}
        </fieldset>

        <div className={styles.sortFields}>
          <label htmlFor="sort-field">Sort by</label>
          <select id="sort-field" value={view.sortField} onChange={(event) => setView((current) => ({ ...current, sortField: event.target.value as TaskSortField }))}>
            <option value="createdAt">Created date</option>
            <option value="updatedAt">Updated date</option>
            <option value="priority">Priority</option>
          </select>
          <label htmlFor="sort-direction">Order</label>
          <select id="sort-direction" value={view.sortDirection} onChange={(event) => setView((current) => ({ ...current, sortDirection: event.target.value as TaskSortDirection }))}>
            <option value="desc">Descending</option>
            <option value="asc">Ascending</option>
          </select>
        </div>

        {filtersActive && <Button variant="secondary" size="sm" onClick={clearFilters}>Clear filters</Button>}
      </section>

      {tasks.length === 0 ? (
        <div className={styles.noTasksState}>
          <h2>No tasks available</h2>
          <p>Create your first task to start the workflow.</p>
          <Button onClick={openCreateForm}>Add Task</Button>
        </div>
      ) : (
        <WorkflowBoard tasks={filteredTasks} onEditTask={openEditForm} onStatusChange={updateTaskStatus} filtered={filtersActive} />
      )}

      {formOpen && <TaskForm key={editingTask?.id ?? 'new'} open={formOpen} task={editingTask} onClose={closeForm} onSubmit={handleSubmit} />}
    </main>
  )
}
