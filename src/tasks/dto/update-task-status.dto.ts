import { IsEnum, IsNotEmpty } from 'class-validator';

import { TaskStatus } from '../interfaces/task.interface';

export class UpdateTaskStatusDto {
  @IsNotEmpty()
  @IsEnum(TaskStatus)
  status: TaskStatus;
}
