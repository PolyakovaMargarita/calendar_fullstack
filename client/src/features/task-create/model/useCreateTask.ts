import { useCallback } from 'react';
import { createTask } from '../../../entities/task';
import { getApiErrorMessage } from '../../../shared/lib/errors';

export function useCreateTask(
  reloadTasks: () => Promise<void>,
  setError: (message: string | null) => void,
) {
  return useCallback(
    async (dateStr: string, title: string) => {
      try {
        await createTask(title, dateStr);
        await reloadTasks();
      } catch (e) {
        setError(getApiErrorMessage(e, 'Could not create the task.'));
      }
    },
    [reloadTasks, setError],
  );
}
