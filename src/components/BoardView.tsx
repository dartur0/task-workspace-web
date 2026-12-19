import { useState } from 'react'
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core'
import type { Board, Task } from '../lib/types'
import { STATUSES, normalizeStatus } from '../lib/constants'
import { useMoveTask } from '../lib/useMoveTask'
import { AddTaskForm } from './AddTaskForm'
import { Column } from './Column'
import { TaskCardContent } from './TaskCard'

export function BoardView({ board }: { board: Board }) {
  const [showForm, setShowForm] = useState(false)
  const [activeTask, setActiveTask] = useState<Task | null>(null)
  const moveTask = useMoveTask()

  // distance: клик по ручке без движения не считается началом перетаскивания
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor),
  )

  function handleMove(taskId: number, status: string) {
    const task = board.tasks.find((t) => t.id === taskId)
    if (!task || normalizeStatus(task.status) === status) return
    moveTask.mutate({ id: taskId, status })
  }

  function handleDragStart(event: DragStartEvent) {
    setActiveTask(board.tasks.find((t) => t.id === event.active.id) ?? null)
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveTask(null)
    if (event.over) handleMove(Number(event.active.id), String(event.over.id))
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold">{board.title}</h2>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-indigo-700"
          >
            + Add task
          </button>
        )}
      </div>

      {showForm && (
        <AddTaskForm boardId={board.id} onDone={() => setShowForm(false)} />
      )}

      {moveTask.isError && (
        <p role="alert" className="mb-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          Could not move the task: {moveTask.error.message}
        </p>
      )}

      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setActiveTask(null)}
      >
        <div className="grid gap-4 md:grid-cols-3">
          {STATUSES.map((status) => (
            <Column
              key={status.value}
              status={status.value}
              label={status.label}
              tasks={board.tasks.filter((t) => normalizeStatus(t.status) === status.value)}
              onMove={handleMove}
            />
          ))}
        </div>

        <DragOverlay>
          {activeTask ? (
            <div className="rotate-2 cursor-grabbing">
              <TaskCardContent task={activeTask} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </section>
  )
}
