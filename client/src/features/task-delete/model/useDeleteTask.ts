import { useCallback } from 'react';
import { deleteTask } from '../../../entities/task';
import { getApiErrorMessage } from '../../../shared/lib/errors';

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
        setError(getApiErrorMessage(e, 'Could not delete the task.'));
      }
    },
    [reloadTasks, setError],
  );
}
