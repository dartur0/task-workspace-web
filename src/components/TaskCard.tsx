import type { ReactNode } from 'react'
import { useDraggable } from '@dnd-kit/core'
import type { Task } from '../lib/types'
import { PRIORITIES, STATUSES, normalizeStatus } from '../lib/constants'

const priorityStyles: Record<string, string> = {
  LOW: 'bg-slate-100 text-slate-600',
  MEDIUM: 'bg-amber-100 text-amber-700',
  HIGH: 'bg-red-100 text-red-700',
}

export function TaskCardContent({
  task,
  dragHandle,
  onStatusChange,
}: {
  task: Task
  dragHandle?: ReactNode
  onStatusChange?: (status: string) => void
}) {
  const priorityLabel =
    PRIORITIES.find((p) => p.value === task.priority)?.label ?? task.priority

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
      <div className="flex items-start gap-2">
        {dragHandle}
        <div className="min-w-0 flex-1">
          <p className="break-words text-sm font-medium text-slate-900">{task.title}</p>
          {task.description && (
            <p className="mt-1 line-clamp-3 break-words text-xs text-slate-500">
              {task.description}
            </p>
          )}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <span
          className={`rounded-full px-2 py-0.5 text-xs font-medium ${
            priorityStyles[task.priority] ?? priorityStyles.LOW
          }`}
        >
          {priorityLabel}
        </span>

        {onStatusChange && (
          <select
            aria-label={`Status of ${task.title}`}
            value={normalizeStatus(task.status)}
            onChange={(e) => onStatusChange(e.target.value)}
            className="rounded-md border border-slate-300 bg-white px-1.5 py-1 text-xs text-slate-700 outline-none focus:border-indigo-500"
          >
            {STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        )}
      </div>
    </div>
  )
}

export function TaskCard({
  task,
  onStatusChange,
}: {
  task: Task
  onStatusChange: (status: string) => void
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: task.id,
  })

  // Перетаскивание только за "ручку": так карточку можно спокойно прокручивать пальцем на телефоне,
  // а статус всегда можно сменить через select
  const handle = (
    <button
      type="button"
      aria-label={`Drag ${task.title}`}
      className="mt-0.5 cursor-grab touch-none select-none rounded px-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 active:cursor-grabbing"
      {...listeners}
      {...attributes}
    >
      ⋮⋮
    </button>
  )

  return (
    <div ref={setNodeRef} className={isDragging ? 'opacity-40' : ''}>
      <TaskCardContent task={task} dragHandle={handle} onStatusChange={onStatusChange} />
    </div>
  )
}
