import { ErrorCode } from "../../shared/core/errors/ErrorCodes";
import { LambdaUtils } from "../../shared/infrastructure/lambda/LambdaUtils";
import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { errorHandler } from "../../shared/core/errors/errorHandler";
import { CategoryService } from "../../modules/catalog/application/CategoryService";
import { CategoryRepository } from "../../modules/catalog/infrastructure/mysql/CategoryRepository";
import { initializeDatabase } from "../../shared/infrastructure/configuration/database";
import { UpdateCategoryRequestDTO } from "../../modules/catalog/dto/UpdateCategoryRequestDTO";
import { validate } from "class-validator";
import { plainToInstance } from "class-transformer";
import { AppError } from "../../shared/core/errors/AppError";
import { Logger } from "../../shared/core/Logger";

export const handler = async (
    event: APIGatewayProxyEvent,
): Promise<APIGatewayProxyResult> => {
    try {
    const tenantId = LambdaUtils.getTenantId(event);
        const dataSource = await initializeDatabase();
        const service = new CategoryService(new CategoryRepository(dataSource));

        const id = Number(event.pathParameters?.id);
        if (!id) {
            Logger.warn("Invalid ID provided for UpdateCategory");
            throw new AppError("Invalid ID", 400, undefined, ErrorCode.INVALID_ID);
        }

        const data = JSON.parse(event.body || "{}");
        const dto = plainToInstance(UpdateCategoryRequestDTO, data);

        const errors = await validate(dto);
        if (errors.length > 0) {
            Logger.warn({ errors }, "Validation failed for UpdateCategoryRequestDTO");
            throw new AppError("Validation failed", 400, errors, ErrorCode.VALIDATION_FAILED);
        }

        if (dto.icon && dto.icon.startsWith("data:image")) {
            const s3Service = new (require("../../shared/infrastructure/storage/S3StorageService")).S3StorageService();
            dto.icon = await s3Service.uploadBase64Image(dto.icon, "categories");
        }

        await service.update(tenantId, id, dto);

        Logger.info({ categoryId: id }, "Category updated successfully");
        return { statusCode: 204, body: "" };
    } catch (error: any) {
        return errorHandler(error);
    }
};