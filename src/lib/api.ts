import type {
  Board,
  BoardPayload,
  RegisterPayload,
  Task,
  TaskPayload,
  TokenResponse,
  User,
  Workspace,
  WorkspacePayload,
} from './types'

const API_URL = (
  import.meta.env.VITE_API_URL ?? 'http://localhost:8000'
).replace(/\/$/, '')

const TOKEN_KEY = 'tw_token'

export const tokenStorage = {
  get(): string | null {
    try {
      return localStorage.getItem(TOKEN_KEY)
    } catch {
      return null
    }
  },
  set(token: string) {
    try {
      localStorage.setItem(TOKEN_KEY, token)
    } catch {
      /* localStorage недоступен (например, приватный режим) */
    }
  },
  clear() {
    try {
      localStorage.removeItem(TOKEN_KEY)
    } catch {
      /* ignore */
    }
  },
}

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

// AuthProvider подписывается на это событие, чтобы разлогинить пользователя при 401
let onUnauthorized: (() => void) | null = null
export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler
}

// FastAPI возвращает detail строкой (HTTPException) или массивом (ошибки валидации 422)
function extractErrorMessage(body: unknown, fallback: string): string {
  if (body && typeof body === 'object' && 'detail' in body) {
    const detail = (body as { detail: unknown }).detail
    if (typeof detail === 'string') return detail
    if (Array.isArray(detail)) {
      return detail
        .map((d) => {
          if (d && typeof d === 'object' && 'msg' in d) {
            const loc = Array.isArray((d as { loc?: unknown[] }).loc)
              ? (d as { loc: unknown[] }).loc.slice(1).join('.')
              : ''
            return loc ? `${loc}: ${(d as { msg: string }).msg}` : (d as { msg: string }).msg
          }
          return String(d)
        })
        .join('; ')
    }
  }
  return fallback
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  { auth = true }: { auth?: boolean } = {},
): Promise<T> {
  const headers = new Headers(options.headers)
  const token = tokenStorage.get()
  if (auth && token) headers.set('Authorization', `Bearer ${token}`)

  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, { ...options, headers })
  } catch {
    throw new ApiError(
      0,
      'Не удалось связаться с сервером. Если API на бесплатном хостинге, он мог "уснуть" — подождите минуту и повторите.',
    )
  }

  if (response.status === 204) return undefined as T

  let body: unknown = null
  try {
    body = await response.json()
  } catch {
    /* пустое или не-JSON тело */
  }

  if (!response.ok) {
    if (response.status === 401 && auth) onUnauthorized?.()
    throw new ApiError(
      response.status,
      extractErrorMessage(body, `Ошибка запроса (${response.status})`),
    )
  }

  return body as T
}

function jsonBody(data: unknown): RequestInit {
  return {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  }
}

// Важно: пути с завершающим "/" там, где так объявлено на бэкенде.
// Без него FastAPI отвечает редиректом 307, который за HTTPS-прокси может
// превратиться в http:// и сломать запрос.
export const api = {
  // OAuth2PasswordRequestForm ожидает form-urlencoded с полями username и password
  login(email: string, password: string) {
    const form = new URLSearchParams()
    form.set('username', email)
    form.set('password', password)
    return request<TokenResponse>(
      '/auth/login',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: form,
      },
      { auth: false },
    )
  },

  register(payload: RegisterPayload) {
    return request<User>('/auth/register', jsonBody(payload), { auth: false })
  },

  me() {
    return request<User>('/auth/me')
  },

  getWorkspaces() {
    return request<Workspace[]>('/workspaces/')
  },

  createWorkspace(payload: WorkspacePayload) {
    return request<Workspace>('/workspaces/', jsonBody(payload))
  },

  deleteWorkspace(id: number) {
    return request<void>(`/workspaces/${id}`, { method: 'DELETE' })
  },

  createBoard(payload: BoardPayload) {
    return request<Board>('/boards/', jsonBody(payload))
  },

  createTask(payload: TaskPayload) {
    return request<Task>('/tasks/', jsonBody(payload))
  },

  // Бэкенд принимает new_status как query-параметр, а не JSON
  updateTaskStatus(taskId: number, status: string) {
    return request<Task>(
      `/tasks/${taskId}/status?new_status=${encodeURIComponent(status)}`,
      { method: 'PATCH' },
    )
  },
}
