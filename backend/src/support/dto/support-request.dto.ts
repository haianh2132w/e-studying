import {
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { PaginationDto } from '../../common/dto/pagination.dto.js';

export const SUPPORT_CATEGORIES = [
  'TECHNICAL',
  'PAYMENT',
  'COURSE',
  'ACCOUNT',
  'OTHER',
] as const;
export type SupportCategoryValue = (typeof SUPPORT_CATEGORIES)[number];

export const SUPPORT_STATUSES = [
  'OPEN',
  'IN_PROGRESS',
  'RESOLVED',
  'REJECTED',
] as const;
export type SupportStatusValue = (typeof SUPPORT_STATUSES)[number];

export class CreateSupportRequestDto {
  @IsIn(SUPPORT_CATEGORIES)
  category: SupportCategoryValue;

  @IsString()
  @MinLength(5)
  @MaxLength(200)
  subject: string;

  @IsString()
  @MinLength(10)
  @MaxLength(3000)
  description: string;
}

export class MySupportQueryDto extends PaginationDto {
  @IsOptional()
  @IsIn(SUPPORT_STATUSES)
  status?: SupportStatusValue;
}

export class AdminSupportQueryDto extends PaginationDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  q?: string;

  @IsOptional()
  @IsIn(SUPPORT_STATUSES)
  status?: SupportStatusValue;

  @IsOptional()
  @IsIn(SUPPORT_CATEGORIES)
  category?: SupportCategoryValue;

  @IsOptional()
  @IsIn(['STUDENT', 'INSTRUCTOR'])
  role?: 'STUDENT' | 'INSTRUCTOR';
}

export class HandleSupportRequestDto {
  @IsIn(SUPPORT_STATUSES)
  status: SupportStatusValue;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  adminNote?: string;
}
