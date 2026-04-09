import { ErrorCode } from "../../shared/core/errors/ErrorCodes";
import { LambdaUtils } from "../../shared/infrastructure/lambda/LambdaUtils";
import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { errorHandler } from "../../shared/core/errors/errorHandler";
import { AppError } from "../../shared/core/errors/AppError";
import { CategoryService } from "../../modules/catalog/application/CategoryService";
import { CategoryRepository } from "../../modules/catalog/infrastructure/mysql/CategoryRepository";
import { initializeDatabase } from "../../shared/infrastructure/configuration/database";
import { CreateCategoryRequestDTO } from "../../modules/catalog/dto/CreateCategoryRequestDTO";
import { validate } from "class-validator";
import { plainToInstance } from "class-transformer";
import { Logger } from "../../shared/core/Logger";

export const handler = async (
    event: APIGatewayProxyEvent,
): Promise<APIGatewayProxyResult> => {
    try {
    const tenantId = LambdaUtils.getTenantId(event);
        const dataSource = await initializeDatabase();
        const service = new CategoryService(new CategoryRepository(dataSource));

        const data = JSON.parse(event.body || "{}");
        const dto = plainToInstance(CreateCategoryRequestDTO, data);

        const errors = await validate(dto);
        if (errors.length > 0) {
            Logger.warn({ errors }, "Validation failed for CreateCategoryRequestDTO");
            throw new AppError("Validation failed", 400, errors, ErrorCode.VALIDATION_FAILED);
        }

        if (dto.icon && dto.icon.startsWith("data:image")) {
            const s3Service = new (require("../../shared/infrastructure/storage/S3StorageService")).S3StorageService();
            dto.icon = await s3Service.uploadBase64Image(dto.icon, "categories");
        }

        const result = await service.create(tenantId, dto);
        Logger.info({ categoryId: result.id }, "Category created successfully");

        return { statusCode: 201, body: JSON.stringify(result) };
    } catch (error: any) {
        return errorHandler(error);
    }
};