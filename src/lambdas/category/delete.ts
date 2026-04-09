import { ErrorCode } from "../../shared/core/errors/ErrorCodes";
import { LambdaUtils } from "../../shared/infrastructure/lambda/LambdaUtils";
import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { errorHandler } from "../../shared/core/errors/errorHandler";
import { CategoryService } from "../../modules/catalog/application/CategoryService";
import { CategoryRepository } from "../../modules/catalog/infrastructure/mysql/CategoryRepository";
import { initializeDatabase } from "../../shared/infrastructure/configuration/database";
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
            Logger.warn("Invalid ID provided for DeleteCategory");
            throw new AppError("Invalid ID", 400, undefined, ErrorCode.INVALID_ID);
        }

        await service.delete(tenantId, id);
        Logger.info({ categoryId: id }, "Category deleted successfully");

        return { statusCode: 204, body: "" };
    } catch (error: any) {
        return errorHandler(error);
    }
};