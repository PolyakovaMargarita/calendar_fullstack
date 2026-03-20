import type { Task } from '../model/types';

export function taskMapById(tasks: Task[]): Map<string, Task> {
  return new Map(tasks.map((t) => [t._id, t]));
}
