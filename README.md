# Task Workspace Web

A Kanban-style task manager. React + TypeScript single-page app talking to a FastAPI + PostgreSQL REST API.

**Live demo:** task-workspace-web.vercel.app
**API docs (Swagger):** https://task-workspace-api.onrender.com/docs
**Backend repo:** [task-workspace-api](https://github.com/dartur0/task-workspace-api)

> The API runs on a free hosting plan and goes to sleep after inactivity, so the first request can take up to a minute. Sign up with any email and password to try it out.

![Kanban board](docs/board.png)

| Workspaces | Login |
| --- | --- |
| ![Workspaces](docs/workspaces.png) | ![Login](docs/login.png) |

## Features

- Sign up / log in with JWT authentication, protected routes, automatic logout on `401`
- Workspaces → boards → tasks, with task priority
- Kanban columns (To do / In progress / Done) with drag-and-drop (dnd-kit)
- Status select on every card as a keyboard and touch-friendly alternative to dragging
- Optimistic updates: a card moves instantly and rolls back if the server rejects the change
- Responsive layout (Tailwind CSS)

## Tech stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, React Router, TanStack Query, dnd-kit, Tailwind CSS |
| Backend | FastAPI, SQLAlchemy, Pydantic, JWT, Pytest |
| Database | PostgreSQL (Neon) |
| Hosting | Vercel (frontend), Render (API) |

## Architecture

```mermaid
flowchart LR
  Browser["React SPA (Vercel)"] -->|REST + JWT| API["FastAPI (Render)"]
  API -->|SQLAlchemy| DB[("PostgreSQL (Neon)")]
```

## Notable implementation details

- **API client** (`src/lib/api.ts`): one `request` helper adds the bearer token, parses FastAPI's error format (string or validation array) and logs the user out on `401`.
- **Auth** (`src/auth/`): context + `ProtectedRoute`; the current user is loaded with TanStack Query.
- **Optimistic drag-and-drop** (`src/lib/useMoveTask.ts`): cache is updated in `onMutate`, restored in `onError`, and refetched in `onSettled`.
- **Cold starts**: network errors are turned into a readable message, since the free API instance sleeps when idle.

## Run locally

```bash
git clone https://github.com/dartur0/task-workspace-web.git
cd task-workspace-web
npm install
cp .env.example .env.local   # set VITE_API_URL
npm run dev
```

The backend must allow the frontend origin through its `ALLOWED_ORIGINS` setting (CORS), for example `http://localhost:5173`. See the [backend README](https://github.com/dartur0/task-workspace-api) for how to run the API with Docker Compose.

| Variable | Description |
| --- | --- |
| `VITE_API_URL` | Base URL of the backend, e.g. `http://localhost:8000` |

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check and build for production |
| `npm run lint` | Lint the code |

## Roadmap

- Edit and delete boards and tasks
- Task assignees and due dates
- Component tests (Vitest + Testing Library)