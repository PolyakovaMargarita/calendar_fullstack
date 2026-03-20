import type { Task } from '../types';

const BASE = import.meta.env.VITE_API_BASE ?? '';

function url(path: string): string {
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${BASE}${p}`;
}

async function parseJson<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || res.statusText);
  }
  return res.json() as Promise<T>;
}

export async function fetchTasks(from: string, to: string): Promise<Task[]> {
  const q = new URLSearchParams({ from, to });
  const res = await fetch(`${url('/api/tasks')}?${q.toString()}`);
  return parseJson<Task[]>(res);
}

export async function createTask(title: string, date: string): Promise<Task> {
  const res = await fetch(url('/api/tasks'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, date }),
  });
  return parseJson<Task>(res);
}

export async function patchTask(
  id: string,
  body: Partial<Pick<Task, 'title' | 'date' | 'order'>>,
): Promise<Task> {
  const res = await fetch(url(`/api/tasks/${id}`), {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return parseJson<Task>(res);
}

export async function deleteTask(id: string): Promise<void> {
  const res = await fetch(url(`/api/tasks/${id}`), { method: 'DELETE' });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || res.statusText);
  }
}

export async function reorderTasks(date: string, taskIds: string[]): Promise<Task[]> {
  const res = await fetch(url('/api/tasks/reorder'), {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ date, taskIds }),
  });
  return parseJson<Task[]>(res);
}
