import axios from 'axios';
import { useCallback, useEffect, useState } from 'react';
import { fetchTasks, type Task } from '../../../entities/task';
import { getApiErrorMessage } from '../../../shared/lib/errors';

type Range = { from: string; to: string };

export function useLoadTasks(range: Range) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadTasks = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchTasks(range.from, range.to, signal);
        setTasks(data);
      } catch (e) {
        // Axios uses CanceledError on AbortSignal; not DOMException "AbortError".
        if (axios.isCancel(e)) return;
        if (e instanceof Error && e.name === 'AbortError') return;
        setError(
          getApiErrorMessage(e, 'Could not load tasks. Please try again.'),
        );
      } finally {
        setLoading(false);
      }
    },
    [range.from, range.to],
  );

  useEffect(() => {
    const ac = new AbortController();
    void loadTasks(ac.signal);
    return () => ac.abort();
  }, [loadTasks]);

  return {
    tasks,
    setTasks,
    loading,
    error,
    setError,
    reloadTasks: loadTasks,
  };
}
