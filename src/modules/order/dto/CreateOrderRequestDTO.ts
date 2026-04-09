import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  ValidateNested,
  IsArray,
  Min,
  ArrayMinSize,
  IsEmail,
  MaxLength,
  MinLength,
  IsPositive,
  Trim,
  TrimLowerCase
} from "../../../shared/core/validators/CustomValidators";
import { Type } from "class-transformer";

class OrderItemDTO {
  @IsPositive()
  productId!: number;

  @IsNumber()
  @Min(1)
  quantity!: number;
}

export class CreateOrderRequestDTO {
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(100)
  @Trim()
  customerName!: string;

  @IsString()
  @IsOptional()
  @MaxLength(30)
  @Trim()
  customerPhone?: string;

  @IsEmail()
  @IsOptional()
  @MaxLength(150)
  @TrimLowerCase()
  customerEmail?: string;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  @Trim()
  customerAddress?: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => OrderItemDTO)
  items!: OrderItemDTO[];
}