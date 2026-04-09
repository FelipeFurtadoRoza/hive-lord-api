import { ErrorCode } from "../../shared/core/errors/ErrorCodes";
import { LambdaUtils } from "../../shared/infrastructure/lambda/LambdaUtils";
import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { errorHandler } from "../../shared/core/errors/errorHandler";
import { AppError } from "../../shared/core/errors/AppError";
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

    const id = event.pathParameters?.id;
    if (!id)
      throw new AppError("ID required", 400, undefined, ErrorCode.INVALID_ID);

    const result = await service.getById(tenantId, id);
    if (!result)
      throw new AppError("Product not found", 404, undefined, ErrorCode.NOT_FOUND);

    Logger.info({ productId: id }, "Product retrieved successfully");
    return { statusCode: 200, body: JSON.stringify(result) };
  } catch (error: any) {
    return errorHandler(error);
  }
};