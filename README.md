# Team Workflow

Team Workflow is a responsive React and TypeScript workflow board for creating, editing, filtering and organizing tasks. It uses browser Local Storage, with no backend or external UI library.

## Features

- Create, edit and update tasks
- Backlog, In Progress and Done workflow columns
- Priority, status, assignee and tag display
- Status updates from task cards
- Text search, status and priority filtering
- Created date, updated date and priority sorting
- URL-synchronized view state
- Local Storage persistence and task migration
- Form validation and unsaved-change protection
- Responsive and keyboard-accessible interface

## Technology Stack

- React 19 with functional components and Hooks
- TypeScript
- Vite
- CSS Modules and centralized global CSS variables
- ESLint
- Vitest and Testing Library

## Installation

```bash
npm install
npm run dev
```

Open the local URL reported by Vite.

## Verification Commands

```bash
npm test
npm run typecheck
npm run lint
npm run build
npm run preview
```

## Folder Structure

- `src/components/ui`: reusable design-system components
- `src/features/tasks`: workflow board and task feature components
- `src/hooks`: reusable hooks, including `useTasks`
- `src/types`: shared task and view models
- `src/utils`: task filtering, sorting, migration and formatting helpers
- `src/styles`: centralized design tokens and global styles
- `src/test`: test setup

## Architecture and State

Task CRUD state is managed by `useTasks` and stored in Local Storage under `team-workflow.tasks`. The current storage schema uses `schemaVersion: 1` and a `tasks` array. Older arrays and lower-schema objects are migrated into the current `Task` shape.

Filter and sort state is local React state and is synchronized to the URL query parameters. This allows browser refresh and back/forward navigation to restore the current view.

The task form owns controlled field state and tracks whether values differ from their initial values. Dirty forms require confirmation before closing or unloading.

## Known Limitations

- No backend or multi-user synchronization
- No advanced filtering, sorting presets or server pagination
- Local Storage availability depends on browser privacy/security settings
- Migration is intentionally limited to the simple older task structures described in the application
- Browser confirmation dialogs are used for unsaved-change warnings

## Repository and AI Assistance Disclosure

The repository is initialized with Git. The implementation was developed through separate feature phases and should continue to use focused commits describing the change and reason.

AI assistance was used for project scaffolding, component implementation, test setup, debugging focus-loss behavior, migration logic and documentation. The generated code was reviewed and corrected through linting, type-checking, test execution and production builds.

## Optional Walkthrough

A 3–5 minute screen recording is a recommended deliverable but has not been recorded in this workspace.
