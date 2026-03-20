import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import styled from '@emotion/styled';
import { useState } from 'react';
import type { Task } from '../types';
import type { HolidayRow } from '../lib/holidays';
import { TaskCard } from './TaskCard';

const Wrap = styled.div<{ $muted: boolean; $over: boolean }>`
  min-height: 140px;
  border: 1px solid #ddd;
  background: ${(p) => (p.$muted ? '#f3f3f3' : '#fafafa')};
  box-shadow: ${(p) => (p.$over ? 'inset 0 0 0 2px rgba(59, 130, 246, 0.35)' : 'none')};
  display: flex;
  flex-direction: column;
  padding: 6px;
  gap: 6px;
`;

const Top = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 6px;
`;

const DayNum = styled.span<{ $muted: boolean }>`
  font-size: 13px;
  font-weight: 600;
  color: ${(p) => (p.$muted ? '#999' : '#333')};
`;

const Count = styled.span`
  font-size: 11px;
  color: #888;
`;

const HolidayBlock = styled.div`
  font-size: 11px;
  line-height: 1.3;
  color: #555;
  background: rgba(0, 0, 0, 0.04);
  border-radius: 4px;
  padding: 4px 6px;
  flex-shrink: 0;
`;

const HolidayLine = styled.div`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const List = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
  overflow-y: auto;
  min-height: 0;
`;

const AddRow = styled.div`
  display: flex;
  gap: 4px;
  margin-top: auto;
`;

const Input = styled.input`
  flex: 1;
  font: inherit;
  font-size: 12px;
  padding: 4px 6px;
  border: 1px solid #ccc;
  border-radius: 4px;
`;

const AddBtn = styled.button`
  font: inherit;
  font-size: 12px;
  padding: 4px 8px;
  border-radius: 4px;
  border: 1px solid #ccc;
  background: #fff;
  cursor: pointer;
  white-space: nowrap;
  &:hover {
    background: #f4f4f4;
  }
`;

type Props = {
  dateStr: string;
  dayNumber: number;
  muted: boolean;
  tasks: Task[];
  holidays: HolidayRow[];
  dragDisabled: boolean;
  onAdd: (dateStr: string, title: string) => void;
  onSaveTitle: (id: string, title: string) => void;
  onDelete: (id: string) => void;
};

export function DayCell({
  dateStr,
  dayNumber,
  muted,
  tasks,
  holidays,
  dragDisabled,
  onAdd,
  onSaveTitle,
  onDelete,
}: Props) {
  const { setNodeRef, isOver } = useDroppable({ id: `day-${dateStr}` });
  const [draft, setDraft] = useState('');

  const ids = tasks.map((t) => t._id);

  const submit = () => {
    const t = draft.trim();
    if (!t) return;
    onAdd(dateStr, t);
    setDraft('');
  };

  return (
    <Wrap ref={setNodeRef} $muted={muted} $over={isOver}>
      <Top>
        <DayNum $muted={muted}>{dayNumber}</DayNum>
        {tasks.length > 0 ? <Count>{tasks.length} card(s)</Count> : null}
      </Top>
      {holidays.length > 0 ? (
        <HolidayBlock data-holiday="true">
          {holidays.slice(0, 4).map((h, i) => (
            <HolidayLine
              key={`${h.countryCode}-${h.name}-${i}`}
              title={`${h.name} (${h.countryCode})`}
            >
              {h.name} <small>({h.countryCode})</small>
            </HolidayLine>
          ))}
          {holidays.length > 4 ? (
            <HolidayLine>+{holidays.length - 4} more</HolidayLine>
          ) : null}
        </HolidayBlock>
      ) : null}

      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <List>
          {tasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              dragDisabled={dragDisabled}
              onSaveTitle={onSaveTitle}
              onDelete={onDelete}
            />
          ))}
        </List>
      </SortableContext>

      <AddRow>
        <Input
          placeholder="New task…"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              submit();
            }
          }}
        />
        <AddBtn type="button" onClick={submit}>
          Add
        </AddBtn>
      </AddRow>
    </Wrap>
  );
}
