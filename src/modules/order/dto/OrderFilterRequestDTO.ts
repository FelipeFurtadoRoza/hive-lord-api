import { IsOptional, IsString, IsDateString } from 'class-validator';

export class OrderFilterRequestDTO {
    @IsOptional()
    @IsString()
    status?: string;

    @IsOptional()
    @IsDateString()
    minDate?: string;

    @IsOptional()
    @IsDateString()
    maxDate?: string;

    @IsOptional()
    @IsString()
    customerName?: string;
}