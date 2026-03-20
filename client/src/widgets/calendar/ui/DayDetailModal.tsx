import { useEffect, useId, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import type { HolidayRow } from '../../../entities/holiday';
import type { Task } from '../../../entities/task';
import styles from '../styles/day-detail-modal.module.css';
import { TaskCardStatic } from './TaskCard';

function ModalAddTaskForm({
  dateStr,
  onAdd,
}: {
  dateStr: string;
  onAdd: (dateStr: string, title: string) => void;
}) {
  const [draft, setDraft] = useState('');
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const t = draft.trim();
    if (!t) return;
    onAdd(dateStr, t);
    setDraft('');
  };
  return (
    <form className={styles.addForm} onSubmit={submit}>
      <input
        className={styles.addInput}
        placeholder="New task…"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        aria-label="New task title"
        enterKeyHint="done"
      />
      <button className={styles.addBtn} type="submit" disabled={!draft.trim()}>
        Add
      </button>
    </form>
  );
}

type Props = {
  open: boolean;
  dateStr: string;
  dayLabel: string;
  tasks: Task[];
  holidays: HolidayRow[];
  onClose: () => void;
  onAdd: (dateStr: string, title: string) => void;
  onSaveTitle: (id: string, title: string) => void;
  onDelete: (id: string) => void;
};

export function DayDetailModal({
  open,
  dateStr,
  dayLabel,
  tasks,
  holidays,
  onClose,
  onAdd,
  onSaveTitle,
  onDelete,
}: Props) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  const node = (
    <div className={styles.backdrop} role="presentation" onClick={onClose}>
      <div
        className={styles.panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.header}>
          <h2 id={titleId} className={styles.title}>
            {dayLabel}
          </h2>
          <button
            type="button"
            className={styles.closeBtn}
            aria-label="Close"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        {holidays.length > 0 ? (
          <div className={styles.holidaySection}>
            {holidays.map((h, i) => (
              <p key={`${h.countryCode}-${h.name}-${i}`} className={styles.holidayLine}>
                {h.name}
                {h.englishName ? ` — ${h.englishName}` : null}{' '}
                <small>({h.countryCode})</small>
              </p>
            ))}
          </div>
        ) : null}

        <div className={styles.scroll}>
          {tasks.length === 0 ? (
            <p className={styles.empty}>No tasks for this day</p>
          ) : (
            tasks.map((task) => (
              <TaskCardStatic
                key={task._id}
                task={task}
                onSaveTitle={onSaveTitle}
                onDelete={onDelete}
              />
            ))
          )}
        </div>

        <div className={styles.addBlock}>
          <ModalAddTaskForm key={dateStr} dateStr={dateStr} onAdd={onAdd} />
        </div>
      </div>
    </div>
  );

  return createPortal(node, document.body);
}
