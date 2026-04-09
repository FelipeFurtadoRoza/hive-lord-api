import { LambdaUtils } from "../../shared/infrastructure/lambda/LambdaUtils";
import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { errorHandler } from "../../shared/core/errors/errorHandler";
import { CategoryService } from "../../modules/catalog/application/CategoryService";
import { CategoryRepository } from "../../modules/catalog/infrastructure/mysql/CategoryRepository";
import { initializeDatabase } from "../../shared/infrastructure/configuration/database";

export const handler = async (
    event: APIGatewayProxyEvent,
): Promise<APIGatewayProxyResult> => {
    try {
    const tenantId = LambdaUtils.getTenantId(event);
        const dataSource = await initializeDatabase();
        const service = new CategoryService(new CategoryRepository(dataSource));

        const page = Number(event.queryStringParameters?.page) || 1;
        const limit = Number(event.queryStringParameters?.limit) || 10;

        const result = await service.getAll(tenantId, { page, limit });
        return { statusCode: 200, body: JSON.stringify(result) };
    } catch (error: any) {
        return errorHandler(error);
    }
};