import {IsOptional, IsString, Length, MaxLength} from 'class-validator';

export class UpdateProfileDto{
    @IsOptional() @IsString() @Length(3, 32)
    fullName?:string;

    @IsOptional() @IsString() @MaxLength(1000)
    bio?:string;
}