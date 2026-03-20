import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MongooseTaskRepository } from './repositories/mongoose-task.repository';
import { ParseObjectIdPipe } from './pipes/parse-object-id.pipe';
import { Task, TaskSchema } from './schemas/task.schema';
import { TASK_REPOSITORY } from './tokens/task-repository.token';
import { TasksService } from './tasks.service';
import { TasksController } from './tasks.controller';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Task.name, schema: TaskSchema }]),
  ],
  controllers: [TasksController],
  providers: [
    TasksService,
    ParseObjectIdPipe,
    MongooseTaskRepository,
    {
      provide: TASK_REPOSITORY,
      useExisting: MongooseTaskRepository,
    },
  ],
  exports: [TasksService],
})
export class TasksModule {}
