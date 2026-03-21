import { DndContext, DragOverlay } from "@dnd-kit/core";
import { useCallback, useMemo, useState } from "react";
import { Dropdown } from "../../../shared/components/dropdown";
import { sortTasksForDay } from "../../../entities/task";
import {
  HolidayCountrySelect,
  useHolidayCountrySelect,
} from "../../../features/holiday-country-select";
import { useLoadHolidays } from "../../../features/load-holidays";
import { useLoadTasks } from "../../../features/load-tasks";
import { useCreateTask } from "../../../features/task-create";
import { useDeleteTask } from "../../../features/task-delete";
import { useTaskDrag } from "../../../features/task-drag";
import { useSaveTaskTitle } from "../../../features/task-edit";
import { useTaskSearchFilter } from "../../../features/task-search";
import { cn } from "../../../shared/lib/cn";
import { formatYMD, isWeekend, parseYMDLocal } from "../../../shared/lib/date";
import { useMediaQuery } from "../../../shared/lib/useMediaQuery";
import {
  CALENDAR_WEEKDAY_LABELS,
  CALENDAR_WEEKDAY_LABELS_SHORT,
  useCalendarMonth,
} from "../model";
import styles from "../styles/calendar.module.css";
import { DayCell } from "./DayCell";
import { DayDetailModal } from "./DayDetailModal";
import { TaskDragPreview } from "./TaskCard";

/** Same range as holidays API validation (server). */
const CALENDAR_YEAR_MIN = 1950;
const CALENDAR_YEAR_MAX = 2100;
const CALENDAR_YEAR_OPTIONS = Array.from(
  { length: CALENDAR_YEAR_MAX - CALENDAR_YEAR_MIN + 1 },
  (_, i) => CALENDAR_YEAR_MIN + i,
);

function formatModalDayTitle(dateStr: string) {
  const d = parseYMDLocal(dateStr);
  return d.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

type Props = {
  search: string;
};

export function Calendar({ search }: Props) {
  const {
    year,
    month,
    monthName,
    setYear,
    cells,
    range,
    goToday,
    prevMonth,
    nextMonth,
  } = useCalendarMonth();

  const {
    holidayCountry,
    selectValue: holidaySelectValue,
    onHolidayCountryChange,
  } = useHolidayCountrySelect();

  const { tasks, setTasks, loading, error, setError, reloadTasks } =
    useLoadTasks(range);

  const { holidayMap } = useLoadHolidays(year, holidayCountry);

  const {
    activeTask,
    sensors,
    collisionDetection,
    handleDragStart,
    handleDragEnd,
    handleDragCancel,
  } = useTaskDrag({ tasks, setTasks, setError });

  const { isFiltering, matches, datesWithMatches } = useTaskSearchFilter(
    tasks,
    search,
  );

  const addTask = useCreateTask(reloadTasks, setError);
  const saveTitle = useSaveTaskTitle(reloadTasks, setError);
  const removeTask = useDeleteTask(reloadTasks, setError);

  const todayStr = formatYMD(new Date());
  const isNarrow = useMediaQuery("(max-width: 768px)");
  const [mobileDayModal, setMobileDayModal] = useState<string | null>(null);

  const closeDayModal = useCallback(() => setMobileDayModal(null), []);

  const handlePrevMonth = useCallback(() => {
    setMobileDayModal(null);
    prevMonth();
  }, [prevMonth]);

  const handleNextMonth = useCallback(() => {
    setMobileDayModal(null);
    nextMonth();
  }, [nextMonth]);

  const handleGoToday = useCallback(() => {
    setMobileDayModal(null);
    goToday();
  }, [goToday]);

  const handleYearChange = useCallback(
    (v: string) => {
      setMobileDayModal(null);
      setYear(Number(v));
    },
    [setYear],
  );

  const yearSelectOptions = useMemo(
    () =>
      CALENDAR_YEAR_OPTIONS.map((y) => ({
        value: String(y),
        label: y,
      })),
    [],
  );

  return (
    <div className={styles.shell}>
      <div className={styles.toolbar}>
        <div className={styles.nav}>
          <button
            className={styles.btn}
            type="button"
            onClick={handlePrevMonth}
          >
            ←
          </button>
          <div className={styles.monthHeading}>
            <h1 className={styles.monthTitle}>{monthName}</h1>
            <Dropdown
              value={String(year)}
              options={yearSelectOptions}
              onValueChange={handleYearChange}
              aria-label="Year"
              align="end"
              triggerClassName={styles.yearSelect}
            />
          </div>
          <button
            className={styles.btn}
            type="button"
            onClick={handleNextMonth}
          >
            →
          </button>
          <button className={styles.btn} type="button" onClick={handleGoToday}>
            Today
          </button>
        </div>
        {isFiltering ? (
          <span className={styles.filterHint}>
            Filter: “{search.trim()}” — matching days only, drag-and-drop
            disabled
          </span>
        ) : null}
        <span
          className={cn(
            styles.loadingHint,
            loading && styles.loadingHintVisible,
          )}
          role="status"
          aria-busy={loading}
          aria-hidden={!loading}
        >
          Loading…
        </span>
        <div className={styles.toolbarEnd}>
          <HolidayCountrySelect
            value={holidaySelectValue}
            onChange={onHolidayCountryChange}
          />
        </div>
      </div>

      {error ? <div className={styles.err}>{error}</div> : null}

      <DndContext
        sensors={sensors}
        collisionDetection={collisionDetection}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        <div className={styles.dndInner}>
          {isFiltering ? (
            <div className={styles.searchResults}>
              <p className={styles.searchResultsTitle}>
                Days found: {datesWithMatches.length}
              </p>
              {datesWithMatches.length === 0 ? (
                <div className={styles.emptySearch}>
                  No matches for “{search.trim()}” in the loaded date range
                </div>
              ) : (
                datesWithMatches.map((dateStr) => {
                  const [y, mo, day] = dateStr.split("-").map(Number);
                  const inMonth = y === year && mo === month;
                  const d = parseYMDLocal(dateStr);
                  const dayTasks = sortTasksForDay(tasks, dateStr).filter(
                    matches,
                  );
                  return (
                    <DayCell
                      key={dateStr}
                      dateStr={dateStr}
                      dayNumber={day}
                      muted={!inMonth}
                      isWeekend={isWeekend(d)}
                      isToday={dateStr === todayStr}
                      tasks={dayTasks}
                      dragDisabled
                      onDayOpen={
                        isNarrow ? () => setMobileDayModal(dateStr) : undefined
                      }
                      holidays={holidayMap.get(dateStr) ?? []}
                      onAdd={addTask}
                      onSaveTitle={saveTitle}
                      onDelete={removeTask}
                    />
                  );
                })
              )}
            </div>
          ) : (
            <div className={styles.calendarGrid}>
              <div className={styles.weekdayRow}>
                {CALENDAR_WEEKDAY_LABELS.map((d, i) => (
                  <div key={d} className={styles.weekdayHead}>
                    {isNarrow ? CALENDAR_WEEKDAY_LABELS_SHORT[i] : d}
                  </div>
                ))}
              </div>
              <div className={styles.dayGrid}>
                {cells.map((cell) => {
                  const dateStr = formatYMD(cell.date);
                  const dayTasks = sortTasksForDay(tasks, dateStr).filter(
                    matches,
                  );
                  return (
                    <DayCell
                      key={dateStr}
                      dateStr={dateStr}
                      dayNumber={cell.date.getDate()}
                      muted={!cell.inMonth}
                      isWeekend={isWeekend(cell.date)}
                      isToday={dateStr === todayStr}
                      tasks={dayTasks}
                      dragDisabled={false}
                      onDayOpen={
                        isNarrow ? () => setMobileDayModal(dateStr) : undefined
                      }
                      holidays={holidayMap.get(dateStr) ?? []}
                      onAdd={addTask}
                      onSaveTitle={saveTitle}
                      onDelete={removeTask}
                    />
                  );
                })}
              </div>
            </div>
          )}
          <DragOverlay dropAnimation={null}>
            {activeTask ? <TaskDragPreview task={activeTask} /> : null}
          </DragOverlay>
        </div>
      </DndContext>

      <DayDetailModal
        open={mobileDayModal !== null}
        dateStr={mobileDayModal ?? ""}
        dayLabel={mobileDayModal ? formatModalDayTitle(mobileDayModal) : ""}
        tasks={
          mobileDayModal
            ? sortTasksForDay(tasks, mobileDayModal).filter(matches)
            : []
        }
        holidays={mobileDayModal ? (holidayMap.get(mobileDayModal) ?? []) : []}
        onClose={closeDayModal}
        onAdd={addTask}
        onSaveTitle={saveTitle}
        onDelete={removeTask}
      />
    </div>
  );
}
