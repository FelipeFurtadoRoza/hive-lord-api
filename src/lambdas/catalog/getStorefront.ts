import { LambdaUtils } from "../../shared/infrastructure/lambda/LambdaUtils";
import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { errorHandler } from "../../shared/core/errors/errorHandler";
import { StorefrontService } from "../../modules/catalog/application/StorefrontService";
import { CompanyRepository } from "../../modules/company/infrastructure/mysql/CompanyRepository";
import { CategoryRepository } from "../../modules/catalog/infrastructure/mysql/CategoryRepository";
import { ProductRepository } from "../../modules/catalog/infrastructure/mysql/ProductRepository";
import { StorefrontConfigRepository } from "../../modules/catalog/infrastructure/mysql/StorefrontConfigRepository";
import { initializeDatabase } from "../../shared/infrastructure/configuration/database";
import { Logger } from "../../shared/core/Logger";

export const handler = async (
    event: APIGatewayProxyEvent,
): Promise<APIGatewayProxyResult> => {
    try {
        const tenantId = LambdaUtils.getTenantId(event);
        const dataSource = await initializeDatabase();

        const service = new StorefrontService(
            new CompanyRepository(dataSource),
            new CategoryRepository(dataSource),
            new ProductRepository(dataSource),
            new StorefrontConfigRepository(dataSource)
        );

        const result = await service.getStorefrontData(tenantId);

        Logger.info("Storefront data fetched successfully");

        return { statusCode: 200, body: JSON.stringify(result) };
    } catch (error: any) {
        return errorHandler(error);
    }
};