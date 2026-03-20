import { useCallback, useMemo } from 'react';
import type { Task } from '../../../entities/task';

/**
 * Multi-word AND search on task title (case-insensitive).
 */
export function useTaskSearchFilter(tasks: Task[], searchRaw: string) {
  const searchTerms = useMemo(
    () => searchRaw.trim().toLowerCase().split(/\s+/).filter(Boolean),
    [searchRaw],
  );

  const isFiltering = searchTerms.length > 0;

  const matches = useCallback(
    (t: Task) => {
      if (searchTerms.length === 0) return true;
      const title = t.title.toLowerCase();
      return searchTerms.every((term) => title.includes(term));
    },
    [searchTerms],
  );

  const datesWithMatches = useMemo(() => {
    if (!isFiltering) return [];
    const set = new Set<string>();
    for (const t of tasks) {
      if (matches(t)) set.add(t.date);
    }
    return [...set].sort();
  }, [tasks, isFiltering, matches]);

  return {
    searchTerms,
    isFiltering,
    matches,
    datesWithMatches,
  };
}
