/** REST paths relative to `apiClient` baseURL. */
export const apiPaths = {
  tasks: '/api/tasks',
  tasksReorder: '/api/tasks/reorder',
  holidays: (year: number) => `/api/holidays/${year}`,
} as const;
