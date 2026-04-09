import { ErrorCode } from "../../shared/core/errors/ErrorCodes";
import { LambdaUtils } from "../../shared/infrastructure/lambda/LambdaUtils";
import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { errorHandler } from "../../shared/core/errors/errorHandler";
import { AppError } from "../../shared/core/errors/AppError";
import { UserService } from "../../modules/user/application/UserService";
import { UserRepository } from "../../modules/user/infrastructure/mysql/UserRepository";
import { initializeDatabase } from "../../shared/infrastructure/configuration/database";
import { CreateUserRequestDTO } from "../../modules/user/dto/CreateUserRequestDTO";
import { validate } from "class-validator";
import { plainToInstance } from "class-transformer";
import { Logger } from "../../shared/core/Logger";

export const handler = async (
  event: APIGatewayProxyEvent,
): Promise<APIGatewayProxyResult> => {
  try {
    const tenantId = LambdaUtils.getTenantId(event);
    const dataSource = await initializeDatabase();
    const service = new UserService(new UserRepository(dataSource));

    const id = event.pathParameters?.id;
    if (!id)
      throw new AppError("ID required", 400, undefined, ErrorCode.INVALID_ID);

    const existing = await service.getById(tenantId, id);
    if (!existing)
      throw new AppError("User not found", 404, undefined, ErrorCode.NOT_FOUND);

    const data = JSON.parse(event.body || "{}");
    const dto = plainToInstance(CreateUserRequestDTO, data);

    const errors = await validate(dto, { skipMissingProperties: true });
    if (errors.length > 0) {
      Logger.warn(
        { errors },
        "Validation failed for Update User configuration",
      );
      throw new AppError("Validation failed", 400, errors, ErrorCode.VALIDATION_FAILED);
    }

    await service.update(tenantId, id, dto);
    Logger.info({ userId: id }, "User updated successfully");

    return { statusCode: 204, body: "" };
  } catch (error: any) {
    return errorHandler(error);
  }
};