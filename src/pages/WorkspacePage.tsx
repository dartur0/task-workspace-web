import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'
import { BoardView } from '../components/BoardView'
import { inputClass } from '../components/AuthCard'

export default function WorkspacePage() {
  const { id } = useParams()
  const workspaceId = Number(id)
  const queryClient = useQueryClient()
  const [boardTitle, setBoardTitle] = useState('')

  // На бэкенде нет GET /workspaces/{id}, зато список уже содержит доски и задачи
  const { data: workspaces, isLoading, error } = useQuery({
    queryKey: ['workspaces'],
    queryFn: api.getWorkspaces,
  })
  const workspace = workspaces?.find((w) => w.id === workspaceId)

  const createBoard = useMutation({
    mutationFn: api.createBoard,
    onSuccess: () => {
      setBoardTitle('')
      queryClient.invalidateQueries({ queryKey: ['workspaces'] })
    },
  })

  function handleCreateBoard(e: FormEvent) {
    e.preventDefault()
    const trimmed = boardTitle.trim()
    if (!trimmed) return
    createBoard.mutate({ title: trimmed, workspace_id: workspaceId })
  }

  if (isLoading) return <p className="text-slate-500">Loading…</p>

  if (error) {
    return (
      <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
        {error.message}
      </p>
    )
  }

  if (!workspace) {
    return (
      <div className="space-y-3">
        <p className="text-slate-600">Workspace not found.</p>
        <Link to="/" className="text-indigo-600 hover:underline">
          ← Back to workspaces
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <Link to="/" className="text-sm text-indigo-600 hover:underline">
          ← All workspaces
        </Link>
        <h1 className="mt-2 text-2xl font-semibold">{workspace.title}</h1>
        {workspace.description && (
          <p className="mt-1 text-sm text-slate-600">{workspace.description}</p>
        )}
      </div>

      <form
        onSubmit={handleCreateBoard}
        className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row"
      >
        <input
          aria-label="Board title"
          placeholder="New board title (e.g. Sprint 1)"
          required
          value={boardTitle}
          onChange={(e) => setBoardTitle(e.target.value)}
          className={inputClass}
        />
        <button
          type="submit"
          disabled={createBoard.isPending}
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:opacity-60 sm:whitespace-nowrap"
        >
          {createBoard.isPending ? 'Creating…' : 'Create board'}
        </button>
      </form>
      {createBoard.error && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {createBoard.error.message}
        </p>
      )}

      {workspace.boards.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center text-slate-500">
          No boards yet. Create your first one above.
        </div>
      ) : (
        <div className="space-y-6">
          {workspace.boards.map((board) => (
            <BoardView key={board.id} board={board} />
          ))}
        </div>
      )}
    </div>
  )
}
