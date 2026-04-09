import { IsString, IsOptional, MaxLength, Trim } from "../../../shared/core/validators/CustomValidators";

export class UpdateCategoryRequestDTO {
    @IsString()
    @IsOptional()
    @MaxLength(100)
    @Trim()
    name?: string;

    @IsString()
    @IsOptional()
    @MaxLength(100)
    @Trim()
    icon?: string;

    @IsString()
    @IsOptional()
    @Trim()
    description?: string;
}