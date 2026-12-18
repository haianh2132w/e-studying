import { Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, Max, MaxLength, Min } from 'class-validator';

export class UpsertCourseReviewDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  rating!: number;

  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập nội dung đánh giá' })
  @MaxLength(2000)
  comment!: string;
}
