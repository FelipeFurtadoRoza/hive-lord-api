import { ErrorCode } from "../../shared/core/errors/ErrorCodes";
import { LambdaUtils } from "../../shared/infrastructure/lambda/LambdaUtils";
import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { errorHandler } from "../../shared/core/errors/errorHandler";
import { CompanyService } from "../../modules/company/application/CompanyService";
import { CompanyRepository } from "../../modules/company/infrastructure/mysql/CompanyRepository";
import { initializeDatabase } from "../../shared/infrastructure/configuration/database";
import { UpdateCompanyRequestDTO } from "../../modules/company/dto/UpdateCompanyRequestDTO";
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
        const service = new CompanyService(new CompanyRepository(dataSource));

        const id = Number(event.pathParameters?.id);
        if (!id) {
            Logger.warn("Invalid ID provided for UpdateCompany");
            throw new AppError("Invalid ID", 400, undefined, ErrorCode.INVALID_ID);
        }

        const data = JSON.parse(event.body || "{}");
        const dto = plainToInstance(UpdateCompanyRequestDTO, data);

        const errors = await validate(dto);
        if (errors.length > 0) {
            Logger.warn({ errors }, "Validation failed for UpdateCompanyRequestDTO");
            throw new AppError("Validation failed", 400, errors, ErrorCode.VALIDATION_FAILED);
        }

        if (dto.heroBackgroundImage && dto.heroBackgroundImage.startsWith("data:image")) {
            const s3Service = new (require("../../shared/infrastructure/storage/S3StorageService")).S3StorageService();
            dto.heroBackgroundImage = await s3Service.uploadBase64Image(dto.heroBackgroundImage, "company");
        }

        await service.update(tenantId, id, dto);

        Logger.info({ companyId: id }, "Company info updated successfully");
        return { statusCode: 204, body: "" };
    } catch (error: any) {
        return errorHandler(error);
    }
};