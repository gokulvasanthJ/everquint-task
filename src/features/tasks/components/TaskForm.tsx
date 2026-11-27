import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { Button, Modal, Select, TextArea, TextInput } from '../../../components/ui'
import type { Task, TaskDraft, TaskPriority, TaskStatus } from '../../../types/task'
import styles from '../tasks.module.css'

interface TaskFormProps {
  open: boolean
  task: Task | null
  onClose: () => void
  onSubmit: (draft: TaskDraft) => void
}

interface FormErrors {
  title?: string
  description?: string
  assignee?: string
}

export function TaskForm({ open, task, onClose, onSubmit }: TaskFormProps) {
  const [title, setTitle] = useState(task?.title ?? '')
  const [description, setDescription] = useState(task?.description ?? '')
  const [status, setStatus] = useState<TaskStatus>(task?.status ?? 'Backlog')
  const [priority, setPriority] = useState<TaskPriority>(task?.priority ?? 'Medium')
  const [assignee, setAssignee] = useState(task?.assignee ?? '')
  const [tags, setTags] = useState(task?.tags.join(', ') ?? '')
  const [errors, setErrors] = useState<FormErrors>({})

  const initialValues = {
    title: task?.title ?? '',
    description: task?.description ?? '',
    status: task?.status ?? 'Backlog',
    priority: task?.priority ?? 'Medium',
    assignee: task?.assignee ?? '',
    tags: task?.tags.join(', ') ?? '',
  }

  const dirty = title !== initialValues.title ||
    description !== initialValues.description ||
    status !== initialValues.status ||
    priority !== initialValues.priority ||
    assignee !== initialValues.assignee ||
    tags !== initialValues.tags

  const requestClose = () => {
    if (!dirty || window.confirm('Discard unsaved changes?')) onClose()
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const nextErrors: FormErrors = {}
    if (!title.trim()) nextErrors.title = 'Title is required.'
    if (!description.trim()) nextErrors.description = 'Description is required.'

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    onSubmit({
      title: title.trim(),
      description: description.trim(),
      status,
      priority,
      assignee: assignee.trim() || null,
      tags: tags.split(',').map((tag) => tag.trim()).filter(Boolean),
    })
  }

  useEffect(() => {
    if (!dirty) return

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
    }

    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [dirty])

  return (
    <Modal open={open} title={task ? 'Edit task' : 'Add task'} onClose={requestClose}>
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <TextInput label="Title" value={title} onChange={(event: ChangeEvent<HTMLInputElement>) => setTitle(event.target.value)} error={errors.title} placeholder="Task title" />
        <TextArea label="Description" value={description} onChange={(event: ChangeEvent<HTMLTextAreaElement>) => setDescription(event.target.value)} error={errors.description} placeholder="Describe the task" />
        <div className={styles.formGrid}>
          <Select label="Status" value={status} onChange={(event) => setStatus(event.target.value as TaskStatus)} options={[
            { label: 'Backlog', value: 'Backlog' },
            { label: 'In Progress', value: 'In Progress' },
            { label: 'Done', value: 'Done' },
          ]} />
          <Select label="Priority" value={priority} onChange={(event) => setPriority(event.target.value as TaskPriority)} options={[
            { label: 'Low', value: 'Low' },
            { label: 'Medium', value: 'Medium' },
            { label: 'High', value: 'High' },
          ]} />
        </div>
        <TextInput label="Assignee" value={assignee} onChange={(event) => setAssignee(event.target.value)} placeholder="Person or team" />
        <TextInput label="Tags" value={tags} onChange={(event) => setTags(event.target.value)} placeholder="Design, Frontend" />
        <div className={styles.actions}>
          <Button type="button" variant="secondary" onClick={requestClose}>Cancel</Button>
          <Button type="submit">{task ? 'Save changes' : 'Create task'}</Button>
        </div>
      </form>
    </Modal>
  )
}
