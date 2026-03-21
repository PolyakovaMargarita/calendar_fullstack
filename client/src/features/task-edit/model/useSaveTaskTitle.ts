import { useCallback } from 'react';
import { patchTask } from '../../../entities/task';
import { getApiErrorMessage } from '../../../shared/lib/errors';

export function useSaveTaskTitle(
  reloadTasks: () => Promise<void>,
  setError: (message: string | null) => void,
) {
  return useCallback(
    async (id: string, title: string) => {
      try {
        await patchTask(id, { title });
        await reloadTasks();
      } catch (e) {
        setError(getApiErrorMessage(e, 'Could not update the task.'));
      }
    },
    [reloadTasks, setError],
  );
}
