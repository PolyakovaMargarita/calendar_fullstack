import { apiClient } from './client';
import { apiPaths } from './paths';
import type { Task } from './types/task';

export async function fetchTasks(
  from: string,
  to: string,
  signal?: AbortSignal,
): Promise<Task[]> {
  const { data } = await apiClient.get<Task[]>(apiPaths.tasks, {
    params: { from, to },
    signal,
  });
  return data;
}

export async function createTask(title: string, date: string): Promise<Task> {
  const { data } = await apiClient.post<Task>(apiPaths.tasks, { title, date });
  return data;
}

export async function patchTask(
  id: string,
  body: Partial<Pick<Task, 'title' | 'date' | 'order'>>,
): Promise<Task> {
  const { data } = await apiClient.patch<Task>(`${apiPaths.tasks}/${id}`, body);
  return data;
}

export async function deleteTask(id: string): Promise<void> {
  await apiClient.delete(`${apiPaths.tasks}/${id}`);
}

export async function reorderTasks(date: string, taskIds: string[]): Promise<Task[]> {
  const { data } = await apiClient.put<Task[]>(apiPaths.tasksReorder, {
    date,
    taskIds,
  });
  return data;
}
