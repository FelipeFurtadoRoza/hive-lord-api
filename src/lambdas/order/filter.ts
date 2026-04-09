import { LambdaUtils } from "../../shared/infrastructure/lambda/LambdaUtils";
import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { errorHandler } from "../../shared/core/errors/errorHandler";
import { OrderService } from "../../modules/order/application/OrderService";
import { OrderRepository } from "../../modules/order/infrastructure/mysql/OrderRepository";
import { initializeDatabase } from "../../shared/infrastructure/configuration/database";
import { Logger } from "../../shared/core/Logger";
import { OrderFilterRequestDTO } from "../../modules/order/dto/OrderFilterRequestDTO";
import { plainToInstance } from "class-transformer";
import { validate } from "class-validator";
import { AppError } from "../../shared/core/errors/AppError";
import { ErrorCode } from "../../shared/core/errors/ErrorCodes";

export const handler = async (
    event: APIGatewayProxyEvent,
): Promise<APIGatewayProxyResult> => {
    try {
        const tenantId = LambdaUtils.getTenantId(event);
        const dataSource = await initializeDatabase();
        const service = new OrderService(new OrderRepository(dataSource));

        const body = JSON.parse(event.body || "{}");
        const { filters, options } = body;

        const filterDto = plainToInstance(OrderFilterRequestDTO, filters || {});
        const errors = await validate(filterDto);

        if (errors.length > 0) {
            throw new AppError("Invalid filter params", 400, errors, ErrorCode.VALIDATION_ERROR);
        }

        const page = options?.page ? parseInt(options.page) : 1;
        const limit = options?.limit ? parseInt(options.limit) : 10;

        const result = await service.filter(tenantId, filters, { page, limit });

        Logger.info(
            { filters, page, limit, total: result.total },
            "Orders filtered successfully",
        );

        return { statusCode: 200, body: JSON.stringify(result) };
    } catch (error: any) {
        return errorHandler(error);
    }
};