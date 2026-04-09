import {
    IsString as CVIsString,
    IsNotEmpty as CVIsNotEmpty,
    IsEmail as CVIsEmail,
    MinLength as CVMinLength,
    MaxLength as CVMaxLength,
    IsNumber as CVIsNumber,
    IsPositive as CVIsPositive,
    IsUrl as CVIsUrl,
    IsBoolean as CVIsBoolean,
    IsArray as CVIsArray,
    ArrayMinSize as CVArrayMinSize,
    Min as CVMin,
    ValidationOptions,
    IsOptional as CVIsOptional,
    ValidateNested as CVValidateNested
} from 'class-validator';
import { Transform } from 'class-transformer';
import { ValidationMessages } from '../../domain/enums/ValidationMessages';

export function Trim() {
    return Transform(({ value }) => (typeof value === "string" ? value.trim() : (typeof value === "object" && value !== null && !Array.isArray(value) && typeof value.trim === "function" ? value.trim() : (value?.trim ? value.trim() : value))));
}

export function TrimSafely() {
    return Transform(({ value }) => (typeof value === "string" ? value.trim() : value));
}

export function TrimLowerCase() {
    return Transform(({ value }) => (typeof value === "string" ? value.trim().toLowerCase() : value));
}


export function IsString(validationOptions?: ValidationOptions) {
    return CVIsString({ message: ValidationMessages.IS_STRING, ...validationOptions });
}

export function IsNotEmpty(validationOptions?: ValidationOptions) {
    return CVIsNotEmpty({ message: ValidationMessages.IS_NOT_EMPTY, ...validationOptions });
}

export function IsEmail(validationOptions?: ValidationOptions) {
    return CVIsEmail({}, { message: ValidationMessages.IS_EMAIL, ...validationOptions });
}

export function IsNumber(validationOptions?: ValidationOptions) {
    return CVIsNumber({}, { message: ValidationMessages.IS_NUMBER, ...validationOptions });
}

export function IsPositive(validationOptions?: ValidationOptions) {
    return CVIsPositive({ message: ValidationMessages.IS_POSITIVE, ...validationOptions });
}

export function IsUrl(validationOptions?: ValidationOptions) {
    return CVIsUrl({}, { message: ValidationMessages.IS_URL, ...validationOptions });
}

export function IsBoolean(validationOptions?: ValidationOptions) {
    return CVIsBoolean({ message: ValidationMessages.IS_BOOLEAN, ...validationOptions });
}

export function IsArray(validationOptions?: ValidationOptions) {
    return CVIsArray({ message: ValidationMessages.IS_ARRAY, ...validationOptions });
}

export function IsOptional(validationOptions?: ValidationOptions) {
    return CVIsOptional(validationOptions);
}

export function ValidateNested(validationOptions?: ValidationOptions) {
    return CVValidateNested(validationOptions);
}

export function MinLength(min: number, validationOptions?: ValidationOptions) {
    return CVMinLength(min, { message: ValidationMessages.MIN_LENGTH(min), ...validationOptions });
}

export function MaxLength(max: number, validationOptions?: ValidationOptions) {
    return CVMaxLength(max, { message: ValidationMessages.MAX_LENGTH(max), ...validationOptions });
}

export function Min(min: number, validationOptions?: ValidationOptions) {
    return CVMin(min, { message: ValidationMessages.MIN_VALUE(min), ...validationOptions });
}

export function ArrayMinSize(min: number, validationOptions?: ValidationOptions) {
    return CVArrayMinSize(min, { message: ValidationMessages.ARRAY_MIN_SIZE(min), ...validationOptions });
}