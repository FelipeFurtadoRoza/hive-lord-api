import { IsOptional, IsDateString, IsNumber, IsArray, IsPositive, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ValidationMessages } from '../../../../shared/domain/enums/ValidationMessages';

export class GenerateBIDTO {
    @IsOptional()
    @IsDateString({}, { message: "A data inicial deve estar em formato ISO-8601 (Ex: YYYY-MM-DD)." })
    startDate?: string;

    @IsOptional()
    @IsDateString({}, { message: "A data final deve estar em formato ISO-8601 (Ex: YYYY-MM-DD)." })
    endDate?: string;

    @IsOptional()
    @Type(() => Number)
    @IsNumber({}, { message: ValidationMessages.IS_NUMBER })
    @Min(0, { message: ValidationMessages.MIN_VALUE(0) })
    minOrderValue?: number;

    @IsOptional()
    @Type(() => Number)
    @IsNumber({}, { message: ValidationMessages.IS_NUMBER })
    @Min(0, { message: ValidationMessages.MIN_VALUE(0) })
    maxOrderValue?: number;

    @IsOptional()
    @IsArray({ message: ValidationMessages.IS_ARRAY })
    @IsNumber({}, { each: true, message: ValidationMessages.IS_NUMBER })
    @IsPositive({ each: true, message: ValidationMessages.IS_POSITIVE })
    categoryIds?: number[];
}