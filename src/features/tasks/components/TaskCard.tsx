import { Badge, Card, Select } from '../../../components/ui'
import type { Task, TaskStatus } from '../../../types/task'
import { formatRelativeTime } from '../../../utils/tasks'
import styles from '../tasks.module.css'

interface TaskCardProps {
  task: Task
  onEdit: (task: Task) => void
  onStatusChange: (id: string, status: TaskStatus) => void
}

export function TaskCard({ task, onEdit, onStatusChange }: TaskCardProps) {
  const priorityVariant = task.priority.toLowerCase() as 'low' | 'medium' | 'high'

  return (
    <Card
      className={styles.taskCard}
      role="button"
      tabIndex={0}
      onClick={() => onEdit(task)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onEdit(task)
        }
      }}
    >
      <div className={styles.taskHeader}>
        <h3 className={styles.taskTitle}>{task.title}</h3>
        <Badge variant={priorityVariant}>{task.priority}</Badge>
      </div>
      <p className={styles.description}>{task.description}</p>
      {task.tags.length > 0 && (
        <div className={styles.tags} aria-label="Task tags">
          {task.tags.map((tag) => <Badge key={tag} variant="info">{tag}</Badge>)}
        </div>
      )}
      <div className={styles.meta}>
        <span>{task.assignee ? `Assigned to ${task.assignee}` : 'Unassigned'}</span>
        <time dateTime={task.updatedAt}>{formatRelativeTime(task.updatedAt)}</time>
      </div>
      <div className={styles.statusSelect} onClick={(event) => event.stopPropagation()}>
        <Select
          label="Status"
          value={task.status}
          onChange={(event) => onStatusChange(task.id, event.target.value as TaskStatus)}
          options={[
            { label: 'Backlog', value: 'Backlog' },
            { label: 'In Progress', value: 'In Progress' },
            { label: 'Done', value: 'Done' },
          ]}
        />
      </div>
    </Card>
  )
}
