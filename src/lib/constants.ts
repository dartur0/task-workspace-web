export const STATUSES = [
  { value: 'TODO', label: 'To do' },
  { value: 'IN_PROGRESS', label: 'In progress' },
  { value: 'DONE', label: 'Done' },
] as const

export const PRIORITIES = [
  { value: 'LOW', label: 'Low' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HIGH', label: 'High' },
] as const

export const DEFAULT_STATUS = STATUSES[0].value

// Задачи с неизвестным статусом (например, созданные вручную через Swagger)
// показываем в первой колонке, чтобы они не пропадали
export function normalizeStatus(status: string): string {
  return STATUSES.some((s) => s.value === status) ? status : DEFAULT_STATUS
}
