import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Length,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

export class FlashcardCardInputDto {
<<<<<<< HEAD
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  id?: number;

=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  @IsString()
  @Length(1, 2000)
  front: string;

  @IsString()
  @Length(1, 3000)
  back: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  hint?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  tag?: string;
}

export class CreateFlashcardDeckDto {
  @IsString()
  @Length(2, 200)
  title: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  courseId?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  chapterId?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  classId?: number;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(200)
  @ValidateNested({ each: true })
  @Type(() => FlashcardCardInputDto)
  cards: FlashcardCardInputDto[];
}

export class UpdateFlashcardDeckDto {
  @IsOptional()
  @IsString()
  @Length(2, 200)
  title?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;

  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(200)
  @ValidateNested({ each: true })
  @Type(() => FlashcardCardInputDto)
  cards?: FlashcardCardInputDto[];
}

export class RecordFlashcardProgressDto {
  @IsIn(['AGAIN', 'HARD', 'MASTERED'])
  status: 'AGAIN' | 'HARD' | 'MASTERED';
}

export class FlashcardDeckQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  courseId?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  chapterId?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  classId?: number;

  @IsOptional()
  @IsIn(['all', 'mine', 'public'])
  scope?: 'all' | 'mine' | 'public';
}
