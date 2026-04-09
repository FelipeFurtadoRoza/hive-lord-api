import { ErrorCode } from "../../shared/core/errors/ErrorCodes";
import { LambdaUtils } from "../../shared/infrastructure/lambda/LambdaUtils";
import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { errorHandler } from "../../shared/core/errors/errorHandler";
import { AppError } from "../../shared/core/errors/AppError";
import { OrderService } from "../../modules/order/application/OrderService";
import { OrderRepository } from "../../modules/order/infrastructure/mysql/OrderRepository";
import { initializeDatabase } from "../../shared/infrastructure/configuration/database";
import { CreateOrderRequestDTO } from "../../modules/order/dto/CreateOrderRequestDTO";
import { validate } from "class-validator";
import { plainToInstance } from "class-transformer";
import { Logger } from "../../shared/core/Logger";

export const handler = async (
  event: APIGatewayProxyEvent,
): Promise<APIGatewayProxyResult> => {
  try {
    const tenantId = LambdaUtils.getTenantId(event);
    const dataSource = await initializeDatabase();
    const service = new OrderService(new OrderRepository(dataSource));

    const id = event.pathParameters?.id;
    if (!id)
      throw new AppError("ID required", 400, undefined, ErrorCode.INVALID_ID);

    const existing = await service.getById(tenantId, id);
    if (!existing)
      throw new AppError("Order not found", 404, undefined, ErrorCode.NOT_FOUND);

    const data = JSON.parse(event.body || "{}");
    const dto = plainToInstance(CreateOrderRequestDTO, data);

    const errors = await validate(dto, { skipMissingProperties: true });
    if (errors.length > 0) {
      Logger.warn(
        { errors },
        "Validation failed for Update Order configuration",
      );
      throw new AppError("Validation failed", 400, errors, ErrorCode.VALIDATION_FAILED);
    }

    await service.update(tenantId, id, dto);
    Logger.info({ orderId: id }, "Order updated successfully");

    return { statusCode: 204, body: "" };
  } catch (error: any) {
    return errorHandler(error);
  }
};