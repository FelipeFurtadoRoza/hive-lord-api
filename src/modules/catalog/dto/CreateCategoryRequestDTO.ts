import { IsString, IsNotEmpty, IsOptional, MaxLength, Trim } from "../../../shared/core/validators/CustomValidators";

export class CreateCategoryRequestDTO {
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    @Trim()
    name!: string;

    @IsString()
    @IsOptional()
    @Trim()
    icon?: string;

    @IsString()
    @IsOptional()
    @Trim()
    description?: string;
}