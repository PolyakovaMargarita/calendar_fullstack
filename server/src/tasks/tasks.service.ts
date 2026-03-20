import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { Types } from 'mongoose';
import type { ITaskRepository } from './interfaces/task-repository.interface';
import { parseObjectIdsOrBadRequest } from './lib/parse-object-ids';
import { TASK_REPOSITORY } from './tokens/task-repository.token';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { ReorderTasksDto } from './dto/reorder-tasks.dto';
import type { TaskDocument } from './schemas/task.schema';

@Injectable()
export class TasksService {
  constructor(
    @Inject(TASK_REPOSITORY) private readonly tasks: ITaskRepository,
  ) {}

  findInRange(from: string, to: string): Promise<TaskDocument[]> {
    return this.tasks.findInRange(from, to);
  }

  async create(dto: CreateTaskDto): Promise<TaskDocument> {
    const maxOrder = await this.tasks.findMaxOrderOnDate(dto.date);
    const nextOrder = maxOrder != null ? maxOrder + 1 : 0;
    return this.tasks.create({ ...dto, order: nextOrder });
  }

  async update(id: Types.ObjectId, dto: UpdateTaskDto): Promise<TaskDocument> {
    const task = await this.tasks.updateById(id, dto);
    if (!task) {
      throw new NotFoundException('Task not found');
    }
    return task;
  }

  async remove(id: Types.ObjectId): Promise<void> {
    const deleted = await this.tasks.deleteById(id);
    if (!deleted) {
      throw new NotFoundException('Task not found');
    }
  }

  async reorder(dto: ReorderTasksDto): Promise<TaskDocument[]> {
    const { date, taskIds } = dto;
    const objectIds = parseObjectIdsOrBadRequest(taskIds);

    const count = await this.tasks.countTasksWithIdsOnDate(objectIds, date);
    if (count !== taskIds.length) {
      throw new BadRequestException(
        'All task ids must exist and belong to the given date',
      );
    }

    await this.tasks.setOrdersForDate(date, objectIds);
    return this.tasks.findByDateSorted(date);
  }
}
