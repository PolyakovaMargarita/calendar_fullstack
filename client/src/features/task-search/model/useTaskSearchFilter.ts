import { useCallback, useMemo } from 'react';
import type { Task } from '../../../entities/task';

/**
 * Prefix match per word in the title (case-insensitive).
 * Each query token must match the beginning of at least one word in the title (any position).
 * Tokens are split by whitespace; AND between tokens.
 */
export function useTaskSearchFilter(tasks: Task[], searchRaw: string) {
  const searchTerms = useMemo(
    () => searchRaw.trim().toLowerCase().split(/\s+/).filter(Boolean),
    [searchRaw],
  );

  const isFiltering = searchTerms.length > 0;

  const matches = useCallback(
    (t: Task) => {
      if (!isFiltering) return true;
      const words = t.title.toLowerCase().split(/\s+/).filter(Boolean);
      return searchTerms.every((term) =>
        words.some((word) => word.startsWith(term)),
      );
    },
    [isFiltering, searchTerms],
  );

  const datesWithMatches = useMemo(() => {
    if (!isFiltering) return [];
    const set = new Set<string>();
    for (const task of tasks) {
      if (matches(task)) set.add(task.date);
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
