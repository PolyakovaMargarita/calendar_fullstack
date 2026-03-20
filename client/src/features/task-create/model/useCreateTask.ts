import { useCallback } from 'react';
import { createTask } from '../../../entities/task';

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
        setError(e instanceof Error ? e.message : 'Create failed');
      }
    },
    [reloadTasks, setError],
  );
}
