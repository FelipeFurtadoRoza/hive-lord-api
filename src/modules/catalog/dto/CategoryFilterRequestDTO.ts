import { IsOptional, IsString } from 'class-validator';

export class CategoryFilterRequestDTO {
    @IsOptional()
    @IsString()
    name?: string;
}