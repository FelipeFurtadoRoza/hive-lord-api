import { IsString, IsNotEmpty, MinLength, MaxLength, Trim } from "../../../shared/core/validators/CustomValidators";

export class CreateAdminRequestDTO {
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(50)
  @Trim()
  username!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  @MaxLength(100)
  passwordHash!: string;
}