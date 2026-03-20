import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type TaskDocument = HydratedDocument<Task>;

@Schema({ timestamps: true })
export class Task {
  @Prop({ required: true, trim: true })
  title: string;

  /** YYYY-MM-DD */
  @Prop({ required: true })
  date: string;

  @Prop({ required: true, default: 0 })
  order: number;
}

export const TaskSchema = SchemaFactory.createForClass(Task);

TaskSchema.index({ date: 1, order: 1 });
