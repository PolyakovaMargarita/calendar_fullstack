import {
  type DragEndEvent,
  type DragStartEvent,
  MouseSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  useCallback,
  useState,
  type Dispatch,
  type SetStateAction,
} from 'react';
import { flushSync } from 'react-dom';
import { taskMapById, type Task } from '../../../entities/task';
import { getApiErrorMessage } from '../../../shared/lib/errors';
import { executeDragApi } from './executeDragApi';
import { optimisticTasksAfterDrag } from './optimisticTasksAfterDrag';

type Params = {
  tasks: Task[];
  setTasks: Dispatch<SetStateAction<Task[]>>;
  setError: (message: string | null) => void;
};

export function useTaskDrag({ tasks, setTasks, setError }: Params) {
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(
    /* PointerSensor also handles touch and can swallow taps; use mouse + touch separately */
    useSensor(MouseSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 200, tolerance: 6 },
    }),
  );

  const handleDragStart = useCallback(
    (event: DragStartEvent) => {
      const id = String(event.active.id);
      setActiveTask(taskMapById(tasks).get(id) ?? null);
    },
    [tasks],
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { over } = event;
      if (!over) {
        setActiveTask(null);
        return;
      }

      const snapshot = tasks;
      const next = optimisticTasksAfterDrag(snapshot, event);

      if (next) {
        flushSync(() => setTasks(next));
      }
      setActiveTask(null);

      if (!next) return;

      void executeDragApi(event, snapshot).catch((e: unknown) => {
        flushSync(() => setTasks(snapshot));
        setError(
          getApiErrorMessage(e, 'Could not save task order. Please try again.'),
        );
      });
    },
    [tasks, setTasks, setError],
  );

  const handleDragCancel = useCallback(() => setActiveTask(null), []);

  return {
    activeTask,
    sensors,
    collisionDetection: closestCenter,
    handleDragStart,
    handleDragEnd,
    handleDragCancel,
  };
}
