import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type FormEvent,
  type KeyboardEvent,
  type MouseEvent,
} from 'react';
import type { HolidayRow } from '../../../entities/holiday';
import type { Task } from '../../../entities/task';
import { cn } from '../../../shared/lib/cn';
import { useMediaQuery } from '../../../shared/lib/useMediaQuery';
import styles from '../styles/day-cell.module.css';
import { TaskCard } from './TaskCard';

type Props = {
  dateStr: string;
  dayNumber: number;
  muted: boolean;
  isWeekend: boolean;
  isToday: boolean;
  tasks: Task[];
  holidays: HolidayRow[];
  dragDisabled: boolean;
  onDayOpen?: () => void;
  onAdd: (dateStr: string, title: string) => void;
  onSaveTitle: (id: string, title: string) => void;
  onDelete: (id: string) => void;
};

export function DayCell({
  dateStr,
  dayNumber,
  muted,
  isWeekend,
  isToday,
  tasks,
  holidays,
  dragDisabled,
  onDayOpen,
  onAdd,
  onSaveTitle,
  onDelete,
}: Props) {
  const { setNodeRef, isOver } = useDroppable({ id: `day-${dateStr}` });
  const [draft, setDraft] = useState('');
  const [composerOpen, setComposerOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const compactUi = useMediaQuery('(max-width: 768px)');

  const ids = tasks.map((t) => t._id);

  useEffect(() => {
    if (composerOpen) inputRef.current?.focus();
  }, [composerOpen]);

  const submit = () => {
    const t = draft.trim();
    if (!t) return;
    onAdd(dateStr, t);
    setDraft('');
    setComposerOpen(false);
  };

  const onAddSubmit = (e: FormEvent) => {
    e.preventDefault();
    submit();
  };

  const onFormBlur = (e: FocusEvent<HTMLFormElement>) => {
    const next = e.relatedTarget as Node | null;
    if (next && formRef.current?.contains(next)) return;
    if (!draft.trim()) setComposerOpen(false);
  };

  /** Mobile: open day modal from whole cell — not from add UI (header “+”/form or desktop footer). */
  const tryOpenDayModal = useCallback(
    (e: MouseEvent<HTMLDivElement>) => {
      if (!onDayOpen || !compactUi) return;
      const t = e.target as HTMLElement;
      if (t.closest(`.${styles.cellFooter}`)) return;
      if (t.closest(`.${styles.addTriggerInTop}`)) return;
      if (t.closest(`.${styles.addFormUnderTop}`)) return;
      onDayOpen();
    },
    [onDayOpen, compactUi],
  );

  const onWrapKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      if (!onDayOpen || !compactUi) return;
      const target = e.target as HTMLElement | null;
      if (
        target?.closest(
          'input, textarea, select, button, [contenteditable="true"]',
        )
      ) {
        return;
      }
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onDayOpen();
      }
    },
    [onDayOpen, compactUi],
  );

  const bgClass = muted
    ? isWeekend
      ? styles.bgMutedWeekend
      : styles.bgMuted
    : isWeekend
      ? styles.bgWeekend
      : styles.bgDefault;

  const cellOpensModal = Boolean(compactUi && onDayOpen);

  return (
    <div
      ref={setNodeRef}
      className={cn(
        styles.wrap,
        bgClass,
        muted && styles.wrapMuted,
        isToday && styles.wrapToday,
        isOver && styles.wrapOver,
        cellOpensModal && styles.wrapCellTap,
      )}
      aria-current={isToday ? 'date' : undefined}
      tabIndex={cellOpensModal ? 0 : undefined}
      aria-label={
        cellOpensModal
          ? `Day ${dayNumber}. Activate to open tasks and holidays.`
          : undefined
      }
      onClick={cellOpensModal ? tryOpenDayModal : undefined}
      onKeyDown={cellOpensModal ? onWrapKeyDown : undefined}
    >
      {compactUi ? (
        <>
          <div className={cn(styles.top, styles.topMobile)}>
            <span
              className={cn(
                styles.dayNum,
                muted && styles.dayNumMuted,
                isToday && styles.dayNumToday,
              )}
            >
              {dayNumber}
            </span>
            {!composerOpen ? (
              <button
                type="button"
                className={cn(styles.addTrigger, styles.addTriggerInTop)}
                aria-label="Add task"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  setComposerOpen(true);
                }}
              >
                +
              </button>
            ) : null}
          </div>
          {composerOpen ? (
            <form
              ref={formRef}
              className={cn(styles.addForm, styles.addFormUnderTop)}
              onSubmit={onAddSubmit}
              onBlur={onFormBlur}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
              aria-label="Add task for this day"
            >
              <input
                ref={inputRef}
                className={cn(styles.input, styles.inputGhost)}
                name="newTaskTitle"
                placeholder="New task…"
                aria-label="New task title. Press Enter to add, Escape to cancel."
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                autoComplete="off"
                enterKeyHint="done"
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    e.preventDefault();
                    setDraft('');
                    setComposerOpen(false);
                  }
                }}
              />
            </form>
          ) : null}
        </>
      ) : (
        <div className={styles.top}>
          <span
            className={cn(
              styles.dayNum,
              muted && styles.dayNumMuted,
              isToday && styles.dayNumToday,
            )}
          >
            {dayNumber}
          </span>
          {tasks.length > 0 ? (
            <span
              className={cn(styles.count, muted && styles.countMuted)}
            >
              {tasks.length} card(s)
            </span>
          ) : null}
        </div>
      )}
      <div className={styles.cellScroll}>
        {holidays.length > 0 ? (
          <div
            className={styles.holidayBlock}
            data-holiday="true"
            aria-label="Holidays (Nager.Date)"
          >
            {!compactUi ? (
              <div className={styles.holidayCaption}>Holidays</div>
            ) : null}
            {holidays.map((h, i) => (
              <div
                key={`${h.countryCode}-${h.name}-${i}`}
                className={styles.holidayLine}
                title={
                  h.englishName
                    ? `${h.name} — ${h.englishName} (${h.countryCode})`
                    : `${h.name} (${h.countryCode})`
                }
              >
                <span>{h.name}</span>
                {!compactUi ? (
                  <small className={styles.holidayCode}> ({h.countryCode})</small>
                ) : null}
              </div>
            ))}
          </div>
        ) : null}

        <div className={styles.body}>
          <SortableContext items={ids} strategy={verticalListSortingStrategy}>
            <div className={styles.list}>
              {tasks.map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  dragDisabled={dragDisabled}
                  hideActions={Boolean(compactUi && onDayOpen)}
                  readOnlyTitle={Boolean(compactUi && onDayOpen)}
                  onSaveTitle={onSaveTitle}
                  onDelete={onDelete}
                />
              ))}
            </div>
          </SortableContext>
        </div>
      </div>

      {!compactUi ? (
        <div className={styles.cellFooter}>
          {composerOpen ? (
            <form
              ref={formRef}
              className={cn(styles.addForm, styles.addFormInFooter)}
              onSubmit={onAddSubmit}
              onBlur={onFormBlur}
              aria-label="Add task for this day"
            >
              <input
                ref={inputRef}
                className={cn(styles.input, styles.inputGhost)}
                name="newTaskTitle"
                placeholder="New task…"
                aria-label="New task title. Press Enter to add, Escape to cancel."
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                autoComplete="off"
                enterKeyHint="done"
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    e.preventDefault();
                    setDraft('');
                    setComposerOpen(false);
                  }
                }}
              />
            </form>
          ) : (
            <div className={styles.footerPlusRow}>
              <button
                type="button"
                className={cn(styles.addTrigger, styles.addTriggerFooter)}
                aria-label="Add task"
                onClick={() => setComposerOpen(true)}
              >
                +
              </button>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
