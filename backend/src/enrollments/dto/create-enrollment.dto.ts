import { Type } from "class-transformer";
<<<<<<< HEAD
import { IsIn, IsInt, IsOptional, Min } from "class-validator";
=======
import { IsInt, IsOptional, Min } from "class-validator";
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be

export class CreateEnrollmentDto {
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    courseId?: number;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    classId?: number;
<<<<<<< HEAD

    @IsOptional()
    @IsIn(['QR', 'PAYPAL'])
    method?: 'QR' | 'PAYPAL';
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
}