import { IsString, IsOptional, MaxLength, IsEmail, Trim, TrimLowerCase } from "../../../shared/core/validators/CustomValidators";

export class CreateCompanyRequestDTO {
    @IsString()
    @IsOptional()
    @Trim()
    aboutUs?: string;

    @IsEmail()
    @IsOptional()
    @MaxLength(200)
    @TrimLowerCase()
    email?: string;

    @IsString()
    @IsOptional()
    @MaxLength(50)
    @Trim()
    phone?: string;

    @IsString()
    @IsOptional()
    @MaxLength(50)
    @Trim()
    whatsapp?: string;

    @IsString()
    @IsOptional()
    @MaxLength(200)
    @Trim()
    instagram?: string;

    @IsString()
    @IsOptional()
    @MaxLength(200)
    @Trim()
    facebook?: string;

    @IsString()
    @IsOptional()
    @MaxLength(200)
    @Trim()
    linkedin?: string;

    @IsString()
    @IsOptional()
    @MaxLength(500)
    @Trim()
    heroBackgroundImage?: string;

    @IsString()
    @IsOptional()
    @MaxLength(20)
    @Trim()
    heroBackgroundColor?: string;
}