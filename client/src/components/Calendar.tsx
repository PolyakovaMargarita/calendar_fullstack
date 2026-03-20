import {
  DndContext,
  type DragEndEvent,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import styled from '@emotion/styled';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  createTask,
  deleteTask,
  fetchTasks,
  patchTask,
  reorderTasks,
} from '../lib/api';
import { fetchWorldHolidaysByYear, type HolidayRow } from '../lib/holidays';
import { formatYMD, getMonthGrid, gridRange } from '../lib/date';
import type { Task } from '../types';
import { DayCell } from './DayCell';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

const Shell = styled.div`
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  text-align: left;
`;

const Toolbar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
`;

const Nav = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const Btn = styled.button`
  font: inherit;
  font-size: 14px;
  padding: 6px 12px;
  border-radius: 6px;
  border: 1px solid #ccc;
  background: #fff;
  cursor: pointer;
  &:hover {
    background: #f4f4f4;
  }
`;

const Title = styled.h1`
  margin: 0;
  font-size: 22px;
  font-weight: 600;
  color: #222;
  min-width: 200px;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 0;
`;

const Head = styled.div`
  padding: 8px 6px;
  font-size: 12px;
  font-weight: 600;
  color: #555;
  border: 1px solid #ddd;
  background: #f0f0f0;
  text-align: center;
`;

const Err = styled.div`
  color: #b91c1c;
  margin-bottom: 12px;
  font-size: 14px;
`;

function taskMapById(tasks: Task[]): Map<string, Task> {
  return new Map(tasks.map((t) => [t._id, t]));
}

function sortDay(tasks: Task[], date: string): Task[] {
  return tasks
    .filter((t) => t.date === date)
    .sort((a, b) => a.order - b.order);
}

type Props = {
  search: string;
};

export function Calendar({ search }: Props) {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1); // 1..12
  const [tasks, setTasks] = useState<Task[]>([]);
  const [holidayMap, setHolidayMap] = useState<Map<string, HolidayRow[]>>(
    () => new Map(),
  );
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const cells = useMemo(() => getMonthGrid(year, month), [year, month]);
  const range = useMemo(() => gridRange(cells), [cells]);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchTasks(range.from, range.to);
      setTasks(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [range.from, range.to]);

  useEffect(() => {
    void loadTasks();
  }, [loadTasks]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const m = await fetchWorldHolidaysByYear(year);
        if (!cancelled) setHolidayMap(m);
      } catch {
        if (!cancelled) setHolidayMap(new Map());
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [year]);

  const monthTitle = useMemo(() => {
    const d = new Date(year, month - 1, 1);
    return d.toLocaleString('en-US', { month: 'long', year: 'numeric' });
  }, [year, month]);

  const q = search.trim().toLowerCase();
  const matches = useCallback(
    (t: Task) => !q || t.title.toLowerCase().includes(q),
    [q],
  );

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  );

  const onDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    const activeId = String(active.id);
    const overId = String(over.id);

    const byId = taskMapById(tasks);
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
      const fullIds = sortDay(tasks, targetDate).map((t) => t._id);
      const oldIndex = fullIds.indexOf(activeId);
      if (oldIndex < 0) return;

      if (overId.startsWith('day-')) {
        const newIndex = fullIds.length - 1;
        if (oldIndex === newIndex) return;
        const newOrder = arrayMove(fullIds, oldIndex, newIndex);
        try {
          await reorderTasks(targetDate, newOrder);
          await loadTasks();
        } catch (e) {
          setError(e instanceof Error ? e.message : 'Reorder failed');
        }
        return;
      }

      if (!overTaskId || activeId === overTaskId) return;
      const newIndex = fullIds.indexOf(overTaskId);
      if (newIndex < 0) return;
      if (oldIndex === newIndex) return;
      const newOrder = arrayMove(fullIds, oldIndex, newIndex);
      try {
        await reorderTasks(targetDate, newOrder);
        await loadTasks();
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Reorder failed');
      }
      return;
    }

    const targetFull = sortDay(tasks, targetDate).filter((t) => t._id !== activeId);
    const ids = targetFull.map((t) => t._id);
    let insertIndex = overTaskId ? ids.indexOf(overTaskId) : ids.length;
    if (insertIndex < 0) insertIndex = ids.length;
    const newIds = [...ids];
    newIds.splice(insertIndex, 0, activeId);

    try {
      await patchTask(activeId, { date: targetDate });
      await reorderTasks(targetDate, newIds);
      const sourceIds = sortDay(tasks, activeTask.date)
        .filter((t) => t._id !== activeId)
        .map((t) => t._id);
      if (sourceIds.length) await reorderTasks(activeTask.date, sourceIds);
      await loadTasks();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Move failed');
    }
  };

  const addTask = async (dateStr: string, title: string) => {
    try {
      await createTask(title, dateStr);
      await loadTasks();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Create failed');
    }
  };

  const saveTitle = async (id: string, title: string) => {
    try {
      await patchTask(id, { title });
      await loadTasks();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Update failed');
    }
  };

  const removeTask = async (id: string) => {
    try {
      await deleteTask(id);
      await loadTasks();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Delete failed');
    }
  };

  const goToday = () => {
    const t = new Date();
    setYear(t.getFullYear());
    setMonth(t.getMonth() + 1);
  };

  const prevMonth = () => {
    if (month === 1) {
      setYear((y) => y - 1);
      setMonth(12);
    } else setMonth((m) => m - 1);
  };

  const nextMonth = () => {
    if (month === 12) {
      setYear((y) => y + 1);
      setMonth(1);
    } else setMonth((m) => m + 1);
  };

  return (
    <Shell>
      <Toolbar>
        <Nav>
          <Btn type="button" onClick={prevMonth}>
            ←
          </Btn>
          <Title>{monthTitle}</Title>
          <Btn type="button" onClick={nextMonth}>
            →
          </Btn>
          <Btn type="button" onClick={goToday}>
            Today
          </Btn>
        </Nav>
        {q ? (
          <span style={{ fontSize: 13, color: '#666' }}>
            Поиск активен — перетаскивание задач отключено
          </span>
        ) : null}
        {loading ? <span style={{ fontSize: 13, color: '#666' }}>Загрузка…</span> : null}
      </Toolbar>

      {error ? <Err>{error}</Err> : null}

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <Grid>
          {WEEKDAYS.map((d) => (
            <Head key={d}>{d}</Head>
          ))}
          {cells.map((cell) => {
            const dateStr = formatYMD(cell.date);
            const dayTasks = sortDay(tasks, dateStr).filter(matches);
            return (
              <DayCell
                key={dateStr}
                dateStr={dateStr}
                dayNumber={cell.date.getDate()}
                muted={!cell.inMonth}
                tasks={dayTasks}
                dragDisabled={Boolean(q)}
                holidays={holidayMap.get(dateStr) ?? []}
                onAdd={addTask}
                onSaveTitle={saveTitle}
                onDelete={removeTask}
              />
            );
          })}
        </Grid>
      </DndContext>
    </Shell>
  );
}
