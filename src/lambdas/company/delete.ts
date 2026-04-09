import { ErrorCode } from "../../shared/core/errors/ErrorCodes";
import { LambdaUtils } from "../../shared/infrastructure/lambda/LambdaUtils";
import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { errorHandler } from "../../shared/core/errors/errorHandler";
import { CompanyService } from "../../modules/company/application/CompanyService";
import { CompanyRepository } from "../../modules/company/infrastructure/mysql/CompanyRepository";
import { initializeDatabase } from "../../shared/infrastructure/configuration/database";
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
            Logger.warn("Invalid ID provided for DeleteCompany");
            throw new AppError("Invalid ID", 400, undefined, ErrorCode.INVALID_ID);
        }

        await service.delete(tenantId, id);
        Logger.info({ companyId: id }, "Company info deleted successfully");

        return { statusCode: 204, body: "" };
    } catch (error: any) {
        return errorHandler(error);
    }
};