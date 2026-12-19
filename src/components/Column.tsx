import { useDroppable } from '@dnd-kit/core'
import type { Task } from '../lib/types'
import { TaskCard } from './TaskCard'

export function Column({
  status,
  label,
  tasks,
  onMove,
}: {
  status: string
  label: string
  tasks: Task[]
  onMove: (taskId: number, status: string) => void
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status })

  return (
    <section
      ref={setNodeRef}
      aria-label={label}
      className={`flex min-h-32 flex-col rounded-xl border p-3 transition-colors ${
        isOver ? 'border-indigo-400 bg-indigo-50' : 'border-slate-200 bg-slate-100/70'
      }`}
    >
      <header className="mb-3 flex items-center justify-between px-1">
        <h3 className="text-sm font-semibold text-slate-700">{label}</h3>
        <span className="rounded-full bg-white px-2 py-0.5 text-xs text-slate-500">
          {tasks.length}
        </span>
      </header>

      <div className="space-y-2">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onStatusChange={(newStatus) => onMove(task.id, newStatus)}
          />
        ))}
        {tasks.length === 0 && (
          <p className="px-1 py-4 text-center text-xs text-slate-400">No tasks</p>
        )}
      </div>
    </section>
  )
}
