import type { Task } from '../model/types';

/** Tasks for one day, sorted by `order`. */
export function sortTasksForDay(tasks: Task[], date: string): Task[] {
  return tasks
    .filter((t) => t.date === date)
    .sort((a, b) => a.order - b.order);
}
