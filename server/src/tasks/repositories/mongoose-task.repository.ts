import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model, Types } from 'mongoose';
import type { ITaskRepository } from '../interfaces/task-repository.interface';
import type { UpdateTaskDto } from '../dto/update-task.dto';
import { Task, type TaskDocument } from '../schemas/task.schema';

@Injectable()
export class MongooseTaskRepository implements ITaskRepository {
  constructor(
    @InjectModel(Task.name) private readonly taskModel: Model<TaskDocument>,
  ) {}

  findInRange(from: string, to: string): Promise<TaskDocument[]> {
    return this.taskModel
      .find({ date: { $gte: from, $lte: to } })
      .sort({ date: 1, order: 1 })
      .exec();
  }

  async findMaxOrderOnDate(date: string): Promise<number | undefined> {
    const max = await this.taskModel
      .findOne({ date })
      .sort({ order: -1 })
      .select('order')
      .lean()
      .exec();
    return max?.order;
  }

  create(data: {
    title: string;
    date: string;
    order: number;
  }): Promise<TaskDocument> {
    const created = new this.taskModel(data);
    return created.save();
  }

  updateById(
    id: Types.ObjectId,
    patch: UpdateTaskDto,
  ): Promise<TaskDocument | null> {
    return this.taskModel
      .findByIdAndUpdate(id, { $set: patch }, { new: true })
      .exec();
  }

  async deleteById(id: Types.ObjectId): Promise<boolean> {
    const res = await this.taskModel.findByIdAndDelete(id).exec();
    return res != null;
  }

  countTasksWithIdsOnDate(
    ids: Types.ObjectId[],
    date: string,
  ): Promise<number> {
    return this.taskModel.countDocuments({ _id: { $in: ids }, date }).exec();
  }

  async setOrdersForDate(
    date: string,
    orderedIds: Types.ObjectId[],
  ): Promise<void> {
    await this.taskModel.bulkWrite(
      orderedIds.map((tid, index) => ({
        updateOne: {
          filter: { _id: tid },
          update: { $set: { order: index, date } },
        },
      })),
    );
  }

  findByDateSorted(date: string): Promise<TaskDocument[]> {
    return this.taskModel.find({ date }).sort({ order: 1 }).exec();
  }
}
