import type { DragEndEvent } from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import {
  patchTask,
  reorderTasks,
  sortTasksForDay,
  taskMapById,
  type Task,
} from '../../../entities/task';

/** Persist drag result after drop (server). */
export async function executeDragApi(
  event: DragEndEvent,
  before: Task[],
): Promise<void> {
  const { active, over } = event;
  if (!over) return;
  const activeId = String(active.id);
  const overId = String(over.id);

  const byId = taskMapById(before);
  const activeTask = byId.get(activeId);
  if (!activeTask) return;

  let targetDate: string;
  let overTaskId: string | null = null;

  if (overId.startsWith('day-')) {
    targetDate = overId.slice(4);
  } else {
    const ot = byId.get(overId);
    if (!ot) return;
    targetDate = ot.date;
    overTaskId = overId;
  }

  if (activeTask.date === targetDate) {
    const fullIds = sortTasksForDay(before, targetDate).map((t) => t._id);
    const oldIndex = fullIds.indexOf(activeId);
    if (oldIndex < 0) return;

    if (overId.startsWith('day-')) {
      const newIndex = fullIds.length - 1;
      if (oldIndex === newIndex) return;
      const newOrder = arrayMove(fullIds, oldIndex, newIndex);
      await reorderTasks(targetDate, newOrder);
      return;
    }

    if (!overTaskId || activeId === overTaskId) return;
    const newIndex = fullIds.indexOf(overTaskId);
    if (newIndex < 0) return;
    if (oldIndex === newIndex) return;
    const newOrder = arrayMove(fullIds, oldIndex, newIndex);
    await reorderTasks(targetDate, newOrder);
    return;
  }

  const targetFull = sortTasksForDay(before, targetDate).filter(
    (t) => t._id !== activeId,
  );
  const ids = targetFull.map((t) => t._id);
  let insertIndex = overTaskId ? ids.indexOf(overTaskId) : ids.length;
  if (insertIndex < 0) insertIndex = ids.length;
  const newIds = [...ids];
  newIds.splice(insertIndex, 0, activeId);

  await patchTask(activeId, { date: targetDate });
  await reorderTasks(targetDate, newIds);
  const sourceIds = sortTasksForDay(before, activeTask.date)
    .filter((t) => t._id !== activeId)
    .map((t) => t._id);
  if (sourceIds.length) await reorderTasks(activeTask.date, sourceIds);
}
