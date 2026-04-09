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
import { Product } from "../../modules/catalog/infrastructure/mysql/entities/Product";

export const handler = async (
  event: APIGatewayProxyEvent,
): Promise<APIGatewayProxyResult> => {
  try {
    const tenantId = LambdaUtils.getTenantId(event);
    const dataSource = await initializeDatabase();
    const service = new OrderService(new OrderRepository(dataSource));

    const data = JSON.parse(event.body || "{}");
    const dto = plainToInstance(CreateOrderRequestDTO, data);

    const errors = await validate(dto);
    Logger.info("Trace: Validated payload");
    if (errors.length > 0) {
      Logger.warn({ errors }, "Validation failed for CreateOrderRequestDTO");
      throw new AppError("Validation failed", 400, errors, ErrorCode.VALIDATION_FAILED);
    }

    const productRepo = dataSource.getRepository(Product);
    let computedTotalAmount = 0;

    await Promise.all(
      dto.items.map(async (item: any) => {
        const dbProduct = await productRepo.findOneBy({ id: item.productId, tenantId });
        if (!dbProduct) {
          throw new AppError(`Product with ID ${item.productId} not found`, 404);
        }

        const unitPrice = Number(dbProduct.price);
        computedTotalAmount += unitPrice * item.quantity;

        item.unitPrice = unitPrice;
        item.tenantId = tenantId;
      })
    );

    const fullPayload = {
      ...dto,
      totalAmount: computedTotalAmount
    };
    Logger.info({ fullPayload }, "Trace: fullPayload ready");

    const result = await service.create(tenantId, fullPayload as any);
    Logger.info({ orderId: result.id }, "Order created successfully");

    return { statusCode: 201, body: JSON.stringify(result) };
  } catch (error: any) {
    return errorHandler(error);
  }
};