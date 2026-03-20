import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useEffect, useRef, useState } from 'react';
import type { Task } from '../../../entities/task';
import { cn } from '../../../shared/lib/cn';
import { taskAccentColor } from '../model';
import styles from '../styles/task-card.module.css';

type Props = {
  task: Task;
  onSaveTitle: (id: string, title: string) => void;
  onDelete: (id: string) => void;
  dragDisabled?: boolean;
  /** Grid mobile: hide pencil/trash; edit/delete only in day modal */
  hideActions?: boolean;
  /** Grid mobile: no double-click / keyboard inline edit */
  readOnlyTitle?: boolean;
};

/** Card under cursor for DragOverlay (not sortable). */
export function TaskDragPreview({ task }: { task: Task }) {
  const accent = taskAccentColor(task._id);
  return (
    <div className={cn(styles.card, styles.cardPreview)}>
      <div
        className={styles.accent}
        style={{ background: accent }}
        aria-hidden
      />
      <div className={styles.title}>{task.title}</div>
    </div>
  );
}

export function TaskCard({
  task,
  onSaveTitle,
  onDelete,
  dragDisabled = false,
  hideActions = false,
  readOnlyTitle = false,
}: Props) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task._id, disabled: dragDisabled });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task.title);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const beginEdit = () => {
    setDraft(task.title);
    setEditing(true);
  };

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editing]);

  const accent = taskAccentColor(task._id);

  const commit = () => {
    const t = draft.trim();
    if (t.length === 0) {
      setDraft(task.title);
      setEditing(false);
      return;
    }
    if (t !== task.title) onSaveTitle(task._id, t);
    setEditing(false);
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        styles.card,
        isDragging ? styles.cardDragging : styles.cardGrab,
      )}
      {...attributes}
      {...(!editing && !dragDisabled ? listeners : {})}
    >
      <div
        className={styles.accent}
        style={{ background: accent }}
        aria-hidden
        title="Visual accent from task id — not labels or priority"
      />
      {editing && !readOnlyTitle ? (
        <textarea
          ref={inputRef}
          className={styles.titleInput}
          rows={1}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              commit();
            }
            if (e.key === 'Escape') {
              setDraft(task.title);
              setEditing(false);
            }
          }}
        />
      ) : (
        <>
          {readOnlyTitle ? (
            <div className={styles.title}>{task.title}</div>
          ) : (
            <div
              className={styles.title}
              role="button"
              tabIndex={0}
              onDoubleClick={beginEdit}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  beginEdit();
                }
              }}
            >
              {task.title}
            </div>
          )}
          {!hideActions ? (
            <div className={styles.actions}>
              <button
                type="button"
                className={cn(styles.iconBtn, styles.iconBtnEdit)}
                aria-label="Edit task"
                title="Edit"
                onClick={(e) => {
                  e.stopPropagation();
                  beginEdit();
                }}
              >
                <span className={styles.mi} aria-hidden>
                  edit
                </span>
              </button>
              <button
                type="button"
                className={cn(styles.iconBtn, styles.iconBtnDelete)}
                aria-label="Delete task"
                title="Delete"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(task._id);
                }}
              >
                <span className={styles.mi} aria-hidden>
                  delete
                </span>
              </button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}

/** Same as TaskCard but not registered with dnd-kit — use in day modal while grid cells hold the sortable TaskCards. */
export function TaskCardStatic({
  task,
  onSaveTitle,
  onDelete,
}: Pick<Props, 'task' | 'onSaveTitle' | 'onDelete'>) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task.title);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const beginEdit = () => {
    setDraft(task.title);
    setEditing(true);
  };

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editing]);

  const accent = taskAccentColor(task._id);

  const commit = () => {
    const t = draft.trim();
    if (t.length === 0) {
      setDraft(task.title);
      setEditing(false);
      return;
    }
    if (t !== task.title) onSaveTitle(task._id, t);
    setEditing(false);
  };

  return (
    <div className={cn(styles.card, styles.cardStatic)}>
      <div
        className={styles.accent}
        style={{ background: accent }}
        aria-hidden
        title="Visual accent from task id — not labels or priority"
      />
      {editing ? (
        <textarea
          ref={inputRef}
          className={styles.titleInput}
          rows={1}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              commit();
            }
            if (e.key === 'Escape') {
              setDraft(task.title);
              setEditing(false);
            }
          }}
        />
      ) : (
        <>
          <div
            className={styles.title}
            role="button"
            tabIndex={0}
            onDoubleClick={beginEdit}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                beginEdit();
              }
            }}
          >
            {task.title}
          </div>
          <div className={styles.actions}>
            <button
              type="button"
              className={cn(styles.iconBtn, styles.iconBtnEdit)}
              aria-label="Edit task"
              title="Edit"
              onClick={(e) => {
                e.stopPropagation();
                beginEdit();
              }}
            >
              <span className={styles.mi} aria-hidden>
                edit
              </span>
            </button>
            <button
              type="button"
              className={cn(styles.iconBtn, styles.iconBtnDelete)}
              aria-label="Delete task"
              title="Delete"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(task._id);
              }}
            >
              <span className={styles.mi} aria-hidden>
                delete
              </span>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
