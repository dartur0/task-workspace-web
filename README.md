# Task Workspace Web

React + TypeScript + Vite frontend for the [Task Workspace API](https://github.com/dartur0/task-workspace-api) (FastAPI + PostgreSQL).

## Stack

React 19, TypeScript, Vite, React Router, TanStack Query, dnd-kit, Tailwind CSS

## Features

- Sign up / log in (JWT, token kept in `localStorage`)
- Protected routes, automatic logout on `401`
- Workspaces: list, create, delete
- Boards and tasks: create boards, add tasks with priority
- Kanban columns (To do / In progress / Done) with drag-and-drop (dnd-kit) and a status select as a keyboard/touch fallback
- Optimistic updates with rollback when the server rejects a change

## Run locally

```bash
npm install
cp .env.example .env.local   # set VITE_API_URL
npm run dev
```

The API must allow the frontend origin via `ALLOWED_ORIGINS` (CORS), e.g. `http://localhost:5173`.

## Environment variables

| Variable | Description |
| --- | --- |
| `VITE_API_URL` | Base URL of the backend, e.g. `http://localhost:8000` |

> The demo API runs on a free hosting plan: the first request after a period of inactivity can take about a minute.
