import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Task, TaskDocument } from './schemas/task.schema';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { ReorderTasksDto } from './dto/reorder-tasks.dto';

@Injectable()
export class TasksService {
  constructor(
    @InjectModel(Task.name) private readonly taskModel: Model<TaskDocument>,
  ) {}

  async findInRange(from: string, to: string): Promise<TaskDocument[]> {
    return this.taskModel
      .find({ date: { $gte: from, $lte: to } })
      .sort({ date: 1, order: 1 })
      .exec();
  }

  async create(dto: CreateTaskDto): Promise<TaskDocument> {
    const max = await this.taskModel
      .findOne({ date: dto.date })
      .sort({ order: -1 })
      .select('order')
      .lean()
      .exec();
    const nextOrder = max ? max.order + 1 : 0;
    const created = new this.taskModel({
      ...dto,
      order: nextOrder,
    });
    return created.save();
  }

  async update(id: string, dto: UpdateTaskDto): Promise<TaskDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Task not found');
    }
    const task = await this.taskModel.findByIdAndUpdate(
      id,
      { $set: dto },
      { new: true },
    );
    if (!task) {
      throw new NotFoundException('Task not found');
    }
    return task;
  }

  async remove(id: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Task not found');
    }
    const res = await this.taskModel.findByIdAndDelete(id).exec();
    if (!res) {
      throw new NotFoundException('Task not found');
    }
  }

  async reorder(dto: ReorderTasksDto): Promise<TaskDocument[]> {
    const { date, taskIds } = dto;
    const objectIds = taskIds.map((tid) => {
      if (!Types.ObjectId.isValid(tid)) {
        throw new BadRequestException(`Invalid task id: ${tid}`);
      }
      return new Types.ObjectId(tid);
    });

    const existing = await this.taskModel
      .find({ _id: { $in: objectIds }, date })
      .select('_id')
      .lean()
      .exec();

    if (existing.length !== taskIds.length) {
      throw new BadRequestException(
        'All task ids must exist and belong to the given date',
      );
    }

    await this.taskModel.bulkWrite(
      taskIds.map((tid, index) => ({
        updateOne: {
          filter: { _id: new Types.ObjectId(tid) },
          update: { $set: { order: index, date } },
        },
      })),
    );

    return this.taskModel
      .find({ date })
      .sort({ order: 1 })
      .exec();
  }
}
