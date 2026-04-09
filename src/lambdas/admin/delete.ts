import { ErrorCode } from "../../shared/core/errors/ErrorCodes";
import { LambdaUtils } from "../../shared/infrastructure/lambda/LambdaUtils";
import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { errorHandler } from "../../shared/core/errors/errorHandler";
import { AppError } from "../../shared/core/errors/AppError";
import { AdminService } from "../../modules/admin/application/AdminService";
import { AdminRepository } from "../../modules/admin/infrastructure/mysql/AdminRepository";
import { initializeDatabase } from "../../shared/infrastructure/configuration/database";
import { Logger } from "../../shared/core/Logger";

export const handler = async (
  event: APIGatewayProxyEvent,
): Promise<APIGatewayProxyResult> => {
  try {
    const tenantId = LambdaUtils.getTenantId(event);
    const dataSource = await initializeDatabase();
    const service = new AdminService(new AdminRepository(dataSource));

    const id = event.pathParameters?.id;
    if (!id)
      throw new AppError("ID required", 400, undefined, ErrorCode.INVALID_ID);

    const existing = await service.getById(tenantId, id);
    if (!existing)
      throw new AppError("Admin not found", 404, undefined, ErrorCode.NOT_FOUND);

    await service.delete(tenantId, id);
    Logger.info({ adminId: id }, "Admin deleted successfully");

    return { statusCode: 204, body: "" };
  } catch (error: any) {
    return errorHandler(error);
  }
};