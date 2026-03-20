import { useCallback } from 'react';
import { deleteTask } from '../../../entities/task';

export function useDeleteTask(
  reloadTasks: () => Promise<void>,
  setError: (message: string | null) => void,
) {
  return useCallback(
    async (id: string) => {
      try {
        await deleteTask(id);
        await reloadTasks();
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Delete failed');
      }
    },
    [reloadTasks, setError],
  );
}
