import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from './api'
import type { Workspace } from './types'

// Смена статуса задачи с оптимистичным обновлением: карточка перемещается сразу,
// а если сервер вернул ошибку — возвращается назад.
export function useMoveTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      api.updateTaskStatus(id, status),

    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: ['workspaces'] })
      const previous = queryClient.getQueryData<Workspace[]>(['workspaces'])

      queryClient.setQueryData<Workspace[]>(['workspaces'], (old) =>
        old?.map((workspace) => ({
          ...workspace,
          boards: workspace.boards.map((board) => ({
            ...board,
            tasks: board.tasks.map((task) =>
              task.id === id ? { ...task, status } : task,
            ),
          })),
        })),
      )

      return { previous }
    },

    onError: (_error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(['workspaces'], context.previous)
      }
    },

    onSettled: () => queryClient.invalidateQueries({ queryKey: ['workspaces'] }),
  })
}
