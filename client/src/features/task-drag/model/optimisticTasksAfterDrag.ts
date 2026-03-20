import type { DragEndEvent } from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import type { Task } from '../../../entities/task';
import { sortTasksForDay } from '../../../entities/task';

/**
 * Right after drop — new task list (no API round-trip).
 * Must match the semantics of `executeDragApi`.
 */
export function optimisticTasksAfterDrag(
  tasks: Task[],
  event: DragEndEvent,
): Task[] | null {
  const { active, over } = event;
  if (!over) return null;
  const activeId = String(active.id);
  const overId = String(over.id);

  const byId = new Map(tasks.map((t) => [t._id, t]));
  const activeTask = byId.get(activeId);
  if (!activeTask) return null;

  let targetDate: string;
  let overTaskId: string | null = null;

  if (overId.startsWith('day-')) {
    targetDate = overId.slice(4);
  } else {
    const ot = byId.get(overId);
    if (!ot) return null;
    targetDate = ot.date;
    overTaskId = overId;
  }

  if (activeTask.date === targetDate) {
    const fullIds = sortTasksForDay(tasks, targetDate).map((t) => t._id);
    const oldIndex = fullIds.indexOf(activeId);
    if (oldIndex < 0) return null;

    let newOrder: string[];
    if (overId.startsWith('day-')) {
      const newIndex = fullIds.length - 1;
      if (oldIndex === newIndex) return null;
      newOrder = arrayMove(fullIds, oldIndex, newIndex);
    } else {
      if (!overTaskId || activeId === overTaskId) return null;
      const newIndex = fullIds.indexOf(overTaskId);
      if (newIndex < 0 || oldIndex === newIndex) return null;
      newOrder = arrayMove(fullIds, oldIndex, newIndex);
    }
    return tasks.map((t) => {
      if (t.date !== targetDate) return t;
      const pos = newOrder.indexOf(t._id);
      if (pos < 0) return t;
      return { ...t, order: pos };
    });
  }

  const sourceDate = activeTask.date;
  const targetFull = sortTasksForDay(tasks, targetDate).filter(
    (t) => t._id !== activeId,
  );
  const ids = targetFull.map((t) => t._id);
  let insertIndex = overTaskId ? ids.indexOf(overTaskId) : ids.length;
  if (insertIndex < 0) insertIndex = ids.length;
  const newIds = [...ids];
  newIds.splice(insertIndex, 0, activeId);

  const remainingSource = sortTasksForDay(tasks, sourceDate).filter(
    (t) => t._id !== activeId,
  );

  return tasks.map((t) => {
    if (t._id === activeId) {
      return { ...t, date: targetDate, order: newIds.indexOf(activeId) };
    }
    if (t.date === targetDate) {
      const pos = newIds.indexOf(t._id);
      if (pos < 0) return t;
      return { ...t, order: pos };
    }
    if (t.date === sourceDate) {
      const pos = remainingSource.findIndex((x) => x._id === t._id);
      if (pos < 0) return t;
      return { ...t, order: pos };
    }
    return t;
  });
}
