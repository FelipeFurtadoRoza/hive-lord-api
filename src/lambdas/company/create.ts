import { ErrorCode } from "../../shared/core/errors/ErrorCodes";
import { LambdaUtils } from "../../shared/infrastructure/lambda/LambdaUtils";
import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { errorHandler } from "../../shared/core/errors/errorHandler";
import { AppError } from "../../shared/core/errors/AppError";
import { CompanyService } from "../../modules/company/application/CompanyService";
import { CompanyRepository } from "../../modules/company/infrastructure/mysql/CompanyRepository";
import { initializeDatabase } from "../../shared/infrastructure/configuration/database";
import { CreateCompanyRequestDTO } from "../../modules/company/dto/CreateCompanyRequestDTO";
import { validate } from "class-validator";
import { plainToInstance } from "class-transformer";
import { Logger } from "../../shared/core/Logger";

export const handler = async (
    event: APIGatewayProxyEvent,
): Promise<APIGatewayProxyResult> => {
    try {
    const tenantId = LambdaUtils.getTenantId(event);
        const dataSource = await initializeDatabase();
        const service = new CompanyService(new CompanyRepository(dataSource));

        const data = JSON.parse(event.body || "{}");
        const dto = plainToInstance(CreateCompanyRequestDTO, data);

        const errors = await validate(dto);
        if (errors.length > 0) {
            Logger.warn({ errors }, "Validation failed for CreateCompanyRequestDTO");
            throw new AppError("Validation failed", 400, errors, ErrorCode.VALIDATION_FAILED);
        }

        const result = await service.create(tenantId, dto);
        Logger.info({ companyId: result.id }, "Company info created successfully");

        return { statusCode: 201, body: JSON.stringify(result) };
    } catch (error: any) {
        return errorHandler(error);
    }
};