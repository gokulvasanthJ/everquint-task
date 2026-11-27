# Team Workflow Architecture

## Component Hierarchy

- `App`
  - `TeamWorkflowBoard`
    - `Toast` and storage feedback
    - Toolbar for search, filters and sorting
    - `WorkflowBoard`
      - Column sections
        - `TaskCard`
    - `TaskForm`
      - `Modal`
      - `TextInput`
      - `TextArea`
      - `Select`
      - `Button`

Reusable design-system components are exported from `src/components/ui/index.ts`.

## Data Flow

The board calls `useTasks` for task state and CRUD operations. Task changes update React state and are persisted as a versioned object in Local Storage. Presentational components receive tasks and callbacks from feature-level components and do not perform CRUD or storage operations.

Filter, search and sort options are held in `TaskViewState` inside `TeamWorkflowBoard`. The URL is synchronized from this state with browser `History` and restored from query parameters on initial load and `popstate` navigation.

## Custom Hooks

- `useTasks`: initializes and validates stored tasks, performs migration, exposes create/update/status operations, and reports storage or migration feedback.

## Task Utilities

`src/utils/tasks.ts` provides task ID generation, relative timestamps, task validation, combined filtering/sorting, URL query parsing, and array toggle behavior.

## Local Storage Schema

The current key is `team-workflow.tasks` and the stored shape is:

```text
{
  schemaVersion: 1,
  tasks: Task[]
}
```

The `Task` shape includes `id`, `title`, `description`, `status`, `priority`, `assignee`, `tags`, `createdAt`, and `updatedAt`.

## Migration Approach

On initialization, `useTasks` accepts:

- A simple array of older tasks
- A versioned or lower-version object containing a `tasks` array

Older values are normalized through `migrateTask`. Missing assignee data falls back to `assigneeId` or `null`, missing tags fall back to an empty array, and missing timestamps receive the migration time. Invalid records are excluded. Valid migrated data is written with `schemaVersion: 1`. A success notification is returned to the board after migration.

Corrupted JSON and unreadable or unavailable storage produce a board-level error state instead of crashing.

## Implemented Refactor and Performance Improvement

The task hook was refactored to derive create and update mutations from the latest React state, preventing stale task closures from losing or overwriting updates. Combined filtering and sorting is memoized in `TeamWorkflowBoard` with `useMemo`, so it is recalculated only when tasks or view state change. Form fields remain remounted by task context, avoiding effect-driven state synchronization and preserving strict React lint behavior.
