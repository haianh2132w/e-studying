import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  Length,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

function normalizeUrlInput(value: unknown, emptyValue: undefined | null) {
  if (value === null) return emptyValue;
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  if (!trimmed) return emptyValue;
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export class CreateLessonDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @Length(2, 200)
  @Matches(/^[^<>]*$/, { message: 'Tiêu đề không được chứa ký tự < hoặc >' })
  title: string;

  @IsOptional()
  @IsIn(['VIDEO', 'DOCUMENT', 'LINK'])
  type?: 'VIDEO' | 'DOCUMENT' | 'LINK';

  @IsOptional()
  @IsString()
  @MaxLength(100000)
  content?: string;

  @IsOptional()
  @Transform(({ value }) => normalizeUrlInput(value, undefined))
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true })
  @MaxLength(500)
  resourceUrl?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(1000)
  durationMin?: number;

  @IsOptional()
  @IsBoolean()
  isPreview?: boolean;

  @IsOptional()
  @IsIn(['DRAFT', 'PUBLISHED'])
  status?: 'DRAFT' | 'PUBLISHED';
}

export class UpdateLessonDto {
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @Length(2, 200)
  @Matches(/^[^<>]*$/, { message: 'Tiêu đề không được chứa ký tự < hoặc >' })
  title?: string;

  @IsOptional()
  @IsIn(['VIDEO', 'DOCUMENT', 'LINK'])
  type?: 'VIDEO' | 'DOCUMENT' | 'LINK';

  @IsOptional()
  @IsString()
  @MaxLength(100000)
  content?: string;

  // gửi null hoặc chuỗi rỗng để xóa link
  @IsOptional()
  @Transform(({ value }) => normalizeUrlInput(value, null))
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true })
  @MaxLength(500)
  resourceUrl?: string | null;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(1000)
  durationMin?: number;

  @IsOptional()
  @IsBoolean()
  isPreview?: boolean;

  @IsOptional()
  @IsIn(['DRAFT', 'PUBLISHED'])
  status?: 'DRAFT' | 'PUBLISHED';
}

export { OrderItemDto, ReorderDto } from './instructor-class.dto.js';
