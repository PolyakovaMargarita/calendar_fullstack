import { useCallback } from 'react';
import { patchTask } from '../../../entities/task';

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
        setError(e instanceof Error ? e.message : 'Update failed');
      }
    },
    [reloadTasks, setError],
  );
}
