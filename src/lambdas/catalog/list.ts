import { LambdaUtils } from "../../shared/infrastructure/lambda/LambdaUtils";
import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { errorHandler } from "../../shared/core/errors/errorHandler";
import { ProductService } from "../../modules/catalog/application/ProductService";
import { ProductRepository } from "../../modules/catalog/infrastructure/mysql/ProductRepository";
import { initializeDatabase } from "../../shared/infrastructure/configuration/database";
import { Logger } from "../../shared/core/Logger";

export const handler = async (
  event: APIGatewayProxyEvent,
): Promise<APIGatewayProxyResult> => {
  try {
    const tenantId = LambdaUtils.getTenantId(event);
    const dataSource = await initializeDatabase();
    const service = new ProductService(new ProductRepository(dataSource));

    const page = event.queryStringParameters?.page
      ? parseInt(event.queryStringParameters.page)
      : 1;

    const limit = event.queryStringParameters?.limit
      ? parseInt(event.queryStringParameters.limit)
      : 10;

    const result = await service.getAll(tenantId, { page, limit });
    Logger.info(
      { page, limit, total: result.total },
      "Products list retrieved successfully",
    );

    return { statusCode: 200, body: JSON.stringify(result) };
  } catch (error: any) {
    return errorHandler(error);
  }
};