import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import styled from '@emotion/styled';
import { useEffect, useRef, useState } from 'react';
import type { Task } from '../types';

const PALETTE = ['#22c55e', '#eab308', '#f97316', '#3b82f6', '#a855f7'];

function stripeColors(id: string): string[] {
  let h = 0;
  for (let i = 0; i < id.length; i++) {
    h = (h + id.charCodeAt(i) * 17) % 997;
  }
  return [0, 1, 2].map((i) => PALETTE[(h + i) % PALETTE.length]);
}

const Card = styled.div<{ $dragging: boolean }>`
  background: #fff;
  border: 1px solid #ddd;
  border-radius: 6px;
  padding: 8px 10px 10px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06);
  cursor: grab;
  touch-action: none;
  opacity: ${(p) => (p.$dragging ? 0.85 : 1)};
  transform: ${(p) => (p.$dragging ? 'scale(0.98)' : 'none')};
`;

const Stripes = styled.div`
  display: flex;
  gap: 4px;
  margin-bottom: 6px;
`;

const Stripe = styled.span<{ $bg: string }>`
  flex: 1;
  height: 4px;
  border-radius: 999px;
  background: ${(p) => p.$bg};
`;

const Title = styled.div`
  font-size: 13px;
  line-height: 1.35;
  color: #222;
  word-break: break-word;
`;

const TitleInput = styled.textarea`
  width: 100%;
  min-height: 44px;
  resize: vertical;
  font: inherit;
  font-size: 13px;
  line-height: 1.35;
  padding: 6px 8px;
  border: 1px solid #ccc;
  border-radius: 4px;
  box-sizing: border-box;
`;

const Actions = styled.div`
  display: flex;
  justify-content: flex-end;
  margin-top: 6px;
  gap: 6px;
`;

const Btn = styled.button`
  font: inherit;
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 4px;
  border: 1px solid #ddd;
  background: #f7f7f7;
  cursor: pointer;
  &:hover {
    background: #eee;
  }
`;

type Props = {
  task: Task;
  onSaveTitle: (id: string, title: string) => void;
  onDelete: (id: string) => void;
  dragDisabled?: boolean;
};

export function TaskCard({
  task,
  onSaveTitle,
  onDelete,
  dragDisabled = false,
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

  useEffect(() => {
    setDraft(task.title);
  }, [task.title]);

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editing]);

  const colors = stripeColors(task._id);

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
    <Card
      ref={setNodeRef}
      style={style}
      $dragging={isDragging}
      {...attributes}
      {...(!editing && !dragDisabled ? listeners : {})}
    >
      <Stripes>
        {colors.map((c, i) => (
          <Stripe key={i} $bg={c} />
        ))}
      </Stripes>
      {editing ? (
        <>
          <TitleInput
            ref={inputRef}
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
          <Actions>
            <Btn type="button" onMouseDown={(e) => e.preventDefault()} onClick={commit}>
              OK
            </Btn>
          </Actions>
        </>
      ) : (
        <>
          <Title
            role="button"
            tabIndex={0}
            onDoubleClick={() => setEditing(true)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setEditing(true);
              }
            }}
          >
            {task.title}
          </Title>
          <Actions>
            <Btn
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setEditing(true);
              }}
            >
              Edit
            </Btn>
            <Btn
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(task._id);
              }}
            >
              Delete
            </Btn>
          </Actions>
        </>
      )}
    </Card>
  );
}
