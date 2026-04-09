import { LambdaUtils } from "../../shared/infrastructure/lambda/LambdaUtils";
import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { errorHandler } from "../../shared/core/errors/errorHandler";
import { OrderService } from "../../modules/order/application/OrderService";
import { OrderRepository } from "../../modules/order/infrastructure/mysql/OrderRepository";
import { initializeDatabase } from "../../shared/infrastructure/configuration/database";
import { Logger } from "../../shared/core/Logger";

export const handler = async (
  event: APIGatewayProxyEvent,
): Promise<APIGatewayProxyResult> => {
  try {
    const tenantId = LambdaUtils.getTenantId(event);
    const dataSource = await initializeDatabase();
    const service = new OrderService(new OrderRepository(dataSource));

    const page = event.queryStringParameters?.page
      ? parseInt(event.queryStringParameters.page)
      : 1;

    const limit = event.queryStringParameters?.limit
      ? parseInt(event.queryStringParameters.limit)
      : 10;

    const result = await service.getAll(tenantId, { page, limit });
    Logger.info(
      { page, limit, total: result.total },
      "Orders list retrieved successfully",
    );

    return { statusCode: 200, body: JSON.stringify(result) };
  } catch (error: any) {
    return errorHandler(error);
  }
};