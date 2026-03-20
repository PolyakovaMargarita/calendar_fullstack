import type { Types } from 'mongoose';
import type { TaskDocument } from '../schemas/task.schema';
import type { UpdateTaskDto } from '../dto/update-task.dto';

export interface ITaskRepository {
  findInRange(from: string, to: string): Promise<TaskDocument[]>;

  /** Highest `order` on the given date, or `undefined` if no tasks. */
  findMaxOrderOnDate(date: string): Promise<number | undefined>;

  create(data: {
    title: string;
    date: string;
    order: number;
  }): Promise<TaskDocument>;

  updateById(
    id: Types.ObjectId,
    patch: UpdateTaskDto,
  ): Promise<TaskDocument | null>;

  deleteById(id: Types.ObjectId): Promise<boolean>;

  countTasksWithIdsOnDate(ids: Types.ObjectId[], date: string): Promise<number>;

  setOrdersForDate(date: string, orderedIds: Types.ObjectId[]): Promise<void>;

  findByDateSorted(date: string): Promise<TaskDocument[]>;
}
