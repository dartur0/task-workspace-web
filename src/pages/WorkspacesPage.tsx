import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'
import type { Workspace } from '../lib/types'
import { inputClass } from '../components/AuthCard'

function countTasks(workspace: Workspace) {
  return workspace.boards.reduce((sum, board) => sum + board.tasks.length, 0)
}

export default function WorkspacesPage() {
  const queryClient = useQueryClient()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')

  const {
    data: workspaces,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['workspaces'],
    queryFn: api.getWorkspaces,
  })

  const createMutation = useMutation({
    mutationFn: api.createWorkspace,
    onSuccess: () => {
      setTitle('')
      setDescription('')
      queryClient.invalidateQueries({ queryKey: ['workspaces'] })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: api.deleteWorkspace,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['workspaces'] }),
  })

  function handleCreate(e: FormEvent) {
    e.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return
    createMutation.mutate({
      title: trimmed,
      description: description.trim() || null,
    })
  }

  function handleDelete(workspace: Workspace) {
    if (window.confirm(`Delete "${workspace.title}" with all its boards and tasks?`)) {
      deleteMutation.mutate(workspace.id)
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Your workspaces</h1>
        <p className="mt-1 text-sm text-slate-500">
          A workspace groups boards and tasks for one project or team.
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
      >
        <h2 className="mb-3 text-sm font-medium text-slate-700">New workspace</h2>
        <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <input
            aria-label="Workspace title"
            placeholder="Title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={inputClass}
          />
          <input
            aria-label="Workspace description"
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={inputClass}
          />
          <button
            type="submit"
            disabled={createMutation.isPending}
            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {createMutation.isPending ? 'Creating…' : 'Create'}
          </button>
        </div>
        {createMutation.error && (
          <p role="alert" className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {createMutation.error.message}
          </p>
        )}
      </form>

      {isLoading && <p className="text-slate-500">Loading workspaces…</p>}

      {error && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error.message}
        </p>
      )}

      {deleteMutation.error && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {deleteMutation.error.message}
        </p>
      )}

      {workspaces && workspaces.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center text-slate-500">
          No workspaces yet. Create your first one above.
        </div>
      )}

      {workspaces && workspaces.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2">
          {workspaces.map((workspace) => (
            <li
              key={workspace.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div>
                <h3 className="text-lg font-semibold">
                  <Link
                    to={`/workspaces/${workspace.id}`}
                    className="hover:text-indigo-600 hover:underline"
                  >
                    {workspace.title}
                  </Link>
                </h3>
                {workspace.description && (
                  <p className="mt-1 text-sm text-slate-600">{workspace.description}</p>
                )}
              </div>
              <div className="mt-4 flex items-center justify-between text-sm">
                <span className="text-slate-500">
                  {workspace.boards.length} boards · {countTasks(workspace)} tasks
                </span>
                <button
                  onClick={() => handleDelete(workspace)}
                  disabled={deleteMutation.isPending}
                  className="rounded-md px-2 py-1 text-red-600 transition hover:bg-red-50 disabled:opacity-60"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
