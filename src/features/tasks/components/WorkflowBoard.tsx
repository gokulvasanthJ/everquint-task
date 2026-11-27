import type { Task, TaskStatus } from '../../../types/task'
import { TaskCard } from './TaskCard'
import styles from '../tasks.module.css'

interface WorkflowBoardProps {
  tasks: Task[]
  onEditTask: (task: Task) => void
  onStatusChange: (id: string, status: TaskStatus) => void
  filtered: boolean
}

const columns: TaskStatus[] = ['Backlog', 'In Progress', 'Done']

export function WorkflowBoard({ tasks, onEditTask, onStatusChange, filtered }: WorkflowBoardProps) {
  return (
    <section className={styles.board} aria-label="Workflow board">
      {columns.map((status) => {
        const columnTasks = tasks.filter((task) => task.status === status)

        return (
          <section className={styles.column} key={status} aria-labelledby={`column-${status.replaceAll(' ', '-')}`}>
            <header className={styles.columnHeader}>
              <h2 id={`column-${status.replaceAll(' ', '-')}`} className={styles.columnTitle}>{status}</h2>
              <span aria-label={`${columnTasks.length} tasks`}>{columnTasks.length}</span>
            </header>
            {columnTasks.length === 0 ? (
              <div className={styles.empty}>{filtered ? 'No matching tasks' : `No tasks in ${status}`}</div>
            ) : (
              <div className={styles.taskList}>
                {columnTasks.map((task) => (
                  <TaskCard key={task.id} task={task} onEdit={onEditTask} onStatusChange={onStatusChange} />
                ))}
              </div>
            )}
          </section>
        )
      })}
    </section>
  )
}
