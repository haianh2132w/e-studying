import { Transform, Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { PaginationDto } from '../../common/dto/pagination.dto.js';

export const COURSE_STUDENT_STATUS_FILTERS = [
  'ACTIVE',
  'PENDING',
  'CANCELLED',
  'ALL',
] as const;
export type CourseStudentStatusFilter =
  (typeof COURSE_STUDENT_STATUS_FILTERS)[number];

export class AdminCourseStudentQueryDto extends PaginationDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  q?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  courseId?: number;

  @IsOptional()
  @IsIn(COURSE_STUDENT_STATUS_FILTERS)
  status?: CourseStudentStatusFilter;
}

export class AdminAddCourseStudentDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  courseId: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  userId?: number;

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(2)
  @MaxLength(255)
  emailOrUsername?: string;
}
