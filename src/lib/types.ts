// Типы повторяют Pydantic-схемы из бэкенда (schemas.py)

export interface User {
  id: number
  email: string
  full_name: string
  created_at: string
}

export interface Task {
  id: number
  title: string
  description: string | null
  status: string
  priority: string
  board_id: number
  assignee_id: number | null
  created_at: string
}

export interface Board {
  id: number
  title: string
  workspace_id: number
  tasks: Task[]
  created_at: string
}

export interface Workspace {
  id: number
  title: string
  description: string | null
  owner_id: number
  boards: Board[]
  created_at: string
}

export interface TokenResponse {
  access_token: string
  token_type: string
}

export interface RegisterPayload {
  email: string
  full_name: string
  password: string
}

export interface WorkspacePayload {
  title: string
  description?: string | null
}

export interface BoardPayload {
  title: string
  workspace_id: number
}

export interface TaskPayload {
  title: string
  description?: string | null
  status?: string
  priority?: string
  board_id: number
}
