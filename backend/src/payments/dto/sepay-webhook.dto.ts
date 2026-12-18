import { Type } from "class-transformer";
import { IsIn,IsInt,IsNumber,IsOptional,IsString,Min } from "class-validator";

 export class SepayWebhookDto{
    @IsInt()
    id !: number;

    @IsString()
    content!:string;

    @IsIn(['in','out'])
    transferType!:'in'|'out';

    @Type(()=>Number)
    @IsNumber()
    @Min(0)
    transferAmount:number;

    @IsOptional()
    @IsString()
    referenceCode?:string;
 }