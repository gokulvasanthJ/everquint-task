import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { TeamWorkflowBoard } from './TeamWorkflowBoard'

beforeEach(() => {
  localStorage.clear()
  window.history.replaceState(null, '', '/')
})

afterEach(cleanup)

describe('TeamWorkflowBoard', () => {
  it('creates and displays a task', async () => {
    const user = userEvent.setup()
    render(<TeamWorkflowBoard />)

    await user.click(screen.getAllByRole('button', { name: 'Add Task' })[0])
    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Ship dashboard' } })
    fireEvent.change(screen.getByLabelText('Description'), { target: { value: 'Complete the dashboard workflow' } })
    await user.click(screen.getByRole('button', { name: 'Create task' }))

    await waitFor(() => {
      const raw = localStorage.getItem('team-workflow.tasks')
      if (!raw) throw new Error('No task storage value after submission')
      const stored = JSON.parse(raw) as { tasks: { title: string }[] }
      if (!stored.tasks?.some((task) => task.title === 'Ship dashboard')) throw new Error(`Storage did not contain created task: ${raw}`)
    })
  })

  it('validates required form fields', async () => {
    const user = userEvent.setup()
    render(<TeamWorkflowBoard />)

    await user.click(screen.getAllByRole('button', { name: 'Add Task' })[0])
    await user.click(screen.getByRole('button', { name: 'Create task' }))

    expect(screen.getByText('Title is required.')).toBeInTheDocument()
    expect(screen.getByText('Description is required.')).toBeInTheDocument()
  })

  it('edits an existing task', async () => {
    localStorage.setItem('team-workflow.tasks', JSON.stringify({ schemaVersion: 1, tasks: [
      { id: '1', title: 'Original title', description: 'Original description', status: 'Backlog', priority: 'Medium', assignee: null, tags: [], createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z' },
    ] }))

    const user = userEvent.setup()
    render(<TeamWorkflowBoard />)

    await user.click(screen.getByText('Original title'))
    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Updated title' } })
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(await screen.findByText('Updated title')).toBeInTheDocument()
  })

  it('changes task status using the card status control', async () => {
    localStorage.setItem('team-workflow.tasks', JSON.stringify({ schemaVersion: 1, tasks: [
      { id: '1', title: 'Move me', description: 'Status test', status: 'Backlog', priority: 'Medium', assignee: null, tags: [], createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z' },
    ] }))

    const user = userEvent.setup()
    render(<TeamWorkflowBoard />)

    const statusSelect = screen.getByLabelText('Status')
    await user.selectOptions(statusSelect, 'Done')

    await waitFor(() => {
      const raw = localStorage.getItem('team-workflow.tasks')
      const stored = JSON.parse(raw ?? '{}') as { tasks: { status: string }[] }
      expect(stored.tasks[0].status).toBe('Done')
    })
  })

  it('searches tasks by title and description', async () => {
    localStorage.setItem('team-workflow.tasks', JSON.stringify({ schemaVersion: 1, tasks: [
      { id: '1', title: 'Design review', description: 'Dashboard design', status: 'Backlog', priority: 'High', assignee: null, tags: [], createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z' },
      { id: '2', title: 'API fix', description: 'Resolve timeout', status: 'Done', priority: 'Low', assignee: null, tags: [], createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z' },
    ] }))

    const user = userEvent.setup()
    render(<TeamWorkflowBoard />)
    await user.type(screen.getByLabelText('Search tasks'), 'timeout')

    expect(screen.getByText('API fix')).toBeInTheDocument()
    expect(screen.queryByText('Design review')).not.toBeInTheDocument()
  })

  it('filters tasks by priority', async () => {
    localStorage.setItem('team-workflow.tasks', JSON.stringify({ schemaVersion: 1, tasks: [
      { id: '1', title: 'High task', description: 'Important', status: 'Backlog', priority: 'High', assignee: null, tags: [], createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z' },
      { id: '2', title: 'Low task', description: 'Minor', status: 'Done', priority: 'Low', assignee: null, tags: [], createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z' },
    ] }))

    const user = userEvent.setup()
    render(<TeamWorkflowBoard />)
    await user.click(screen.getByLabelText('High'))

    expect(screen.getByText('High task')).toBeInTheDocument()
    expect(screen.queryByText('Low task')).not.toBeInTheDocument()
  })

  it('migrates a simple older storage array', () => {
    localStorage.setItem('team-workflow.tasks', JSON.stringify([
      { id: 'old-1', title: 'Old task', description: 'Migrated', status: 'Done', priority: 'Medium', assigneeId: 'Sam' },
    ]))

    render(<TeamWorkflowBoard />)

    expect(screen.getByText('Old task')).toBeInTheDocument()
    expect(screen.getByText('Saved tasks were successfully migrated.')).toBeInTheDocument()
    const stored = JSON.parse(localStorage.getItem('team-workflow.tasks') ?? '{}') as { schemaVersion: number }
    expect(stored.schemaVersion).toBe(1)
  })

  it('warns before discarding unsaved form changes', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false)
    const user = userEvent.setup()
    render(<TeamWorkflowBoard />)

    await user.click(screen.getAllByRole('button', { name: 'Add Task' })[0])
    await user.type(screen.getByLabelText('Title'), 'Unsaved')
    await user.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(window.confirm).toHaveBeenCalledWith('Discard unsaved changes?')
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('preserves title input focus during continuous typing', async () => {
    const user = userEvent.setup()
    render(<TeamWorkflowBoard />)

    await user.click(screen.getAllByRole('button', { name: 'Add Task' })[0])
    const title = screen.getByLabelText('Title')
    await user.type(title, 'Continuous typing')

    expect(title).toHaveFocus()
    expect(title).toHaveValue('Continuous typing')
  })
})
