import {
  IsEnum,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { TicketCategory, TicketPriority, TicketStatus } from '@prisma/client';
import { PaginationDto } from '../../common/dto/pagination.dto.js';

export class CreateTicketDto {
  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập tiêu đề ticket' })
  @MaxLength(200)
  subject!: string;

  @IsOptional()
  @IsEnum(TicketCategory)
  category?: TicketCategory;

  @IsOptional()
  @IsEnum(TicketPriority)
  priority?: TicketPriority;

  @IsString()
  @IsNotEmpty({ message: 'Vui lòng mô tả chi tiết vấn đề' })
  @MaxLength(4000)
  description!: string;
}

export class ReplyTicketDto {
  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập nội dung phản hồi' })
  @MaxLength(3000)
  content!: string;
}

export class AdminUpdateTicketDto {
  @IsOptional()
  @IsEnum(TicketStatus)
  status?: TicketStatus;

  @IsOptional()
  @IsEnum(TicketPriority)
  priority?: TicketPriority;

  @IsOptional()
  @IsString()
  @MaxLength(3000)
  reply?: string;

  @IsOptional()
  @IsString()
  @MaxLength(3000)
  resolutionNote?: string;
}

export class TicketQueryDto extends PaginationDto {
  @IsOptional()
  @IsEnum(TicketStatus)
  status?: TicketStatus;

  @IsOptional()
  @IsEnum(TicketCategory)
  category?: TicketCategory;

  @IsOptional()
  @IsEnum(TicketPriority)
  priority?: TicketPriority;

  @IsOptional()
  @IsIn(['all', 'active', 'archived'])
  archived?: 'all' | 'active' | 'archived';

  @IsOptional()
  @IsString()
  @MaxLength(100)
  q?: string;
}
