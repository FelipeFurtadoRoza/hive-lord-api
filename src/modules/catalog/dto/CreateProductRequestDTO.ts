import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsBoolean,
  Min,
  IsUrl,
  MinLength,
  MaxLength,
  IsPositive,
  Trim
} from "../../../shared/core/validators/CustomValidators";

export class CreateProductRequestDTO {
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(150)
  @Trim()
  name!: string;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  @Trim()
  shortDescription?: string;

  @IsString()
  @IsOptional()
  @MaxLength(5000)
  @Trim()
  fullDescription?: string;

  @IsNumber()
  @Min(0)
  price!: number;

  @IsPositive()
  categoryId!: number;

  @IsString()
  @IsOptional()
  @Trim()
  imageUrl?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsNumber()
  @Min(1)
  @IsOptional()
  minimumQuantity?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  readyStock?: number;
}