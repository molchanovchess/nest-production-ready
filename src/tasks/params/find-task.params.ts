import { Transform } from 'class-transformer';
import { IsEnum, IsIn, IsOptional, IsString, MinLength } from 'class-validator';

import { TaskStatus } from '../interfaces/task.interface';

export class FindTaskParams {
  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;

  @IsOptional()
  @MinLength(3)
  @IsString()
  search?: string;

  @IsOptional()
  @IsString({ each: true })
  @Transform(({ value }: { value?: string }) => {
    if (!value) {
      return undefined;
    }

    if (typeof value === 'string') {
      return value
        .split(',')
        .map((label) => label.trim())
        .filter((l) => l.length);
    }

    return value;
  })
  labels?: string[];

  @IsOptional()
  @IsIn(['title', 'status', 'createdAt', 'updatedAt'])
  sortBy?: string = 'createdAt';

  @IsOptional()
  @IsEnum(['ASC', 'DESC'])
  sortOrder?: 'ASC' | 'DESC' = 'DESC';
}
