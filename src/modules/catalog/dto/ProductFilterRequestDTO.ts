import { IsOptional, IsString, IsNumber } from 'class-validator';

export class ProductFilterRequestDTO {
    @IsOptional()
    @IsString()
    name?: string;

    @IsOptional()
    @IsNumber()
    categoryId?: number;

    @IsOptional()
    @IsNumber()
    minPrice?: number;

    @IsOptional()
    @IsNumber()
    maxPrice?: number;
}